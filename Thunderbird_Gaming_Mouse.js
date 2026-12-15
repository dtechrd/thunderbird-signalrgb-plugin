/**
 * Thunderbird Gaming Mouse (C70) - Open Source SignalRGB Plugin
 *
 * Verified hardware & firmware details:
 * - MCU Vendor: Sino Wealth Electronic Ltd. (Sinowealth, VID 0x258A)
 * - Device: Thunderbird Gaming Mouse (PID 0x0012, OEM model "c70" / "007")
 * - USB Strings: Manufacturer "SN TECH", Product "USBGamingMouse", Firmware "FRC-ZMA-V1.0.0.0"
 * - Control Endpoint: MI_01 / COL02, UsagePage 0xFFA0, Usage 0x0001
 * - Protocol: 64-byte HID Feature Report (Report ID 0x03), WriteProp (0x06),
 *             0xBB 0xAA header, register 0x2A (pLights1).
 *             Note: register 0x17 (gLights) was tested and does not control the LED on FRC-ZMA-V1.0.0.0.
 */

export function Name() { return "Thunderbird Gaming Mouse (C70)"; }
export function VendorId() { return 0x258A; }
export function ProductId() { return 0x0012; }
export function Publisher() { return "Open Source Community"; }
export function Size() { return [3, 3]; }
export function DeviceType() { return "mouse"; }
export function Validate(endpoint) { return endpoint.interface === 1 && endpoint.usage === 0x0001 && endpoint.usage_page === 0xFFA0; }
export function ImageUrl() { return "https://assets.signalrgb.com/devices/default/mice/mouse.png"; }
export function ConflictingProcesses() { return ["qcef.exe"]; }

/* global
shutdownColor:readonly
LightingMode:readonly
forcedColor:readonly
hardwareBrightness:readonly
hardwareSpeed:readonly
minUpdateIntervalMs:readonly
colorDeadzone:readonly
*/
export function ControllableParameters() {
	return [
		{
			property: "shutdownColor",
			group: "lighting",
			label: "Shutdown Color",
			description: "This color is applied to the device when the System, or SignalRGB is shutting down",
			min: "0",
			max: "360",
			type: "color",
			default: "#000000",
		},
		{
			property: "LightingMode",
			group: "lighting",
			label: "Lighting Mode",
			description: "Canvas syncs with the SignalRGB effect using rate-limiting. Forced and Hardware modes send a single packet for zero cursor lag.",
			type: "combobox",
			values: ["Canvas", "Forced", "Hardware Breathing", "Hardware Color Shift"],
			default: "Canvas",
		},
		{
			property: "forcedColor",
			group: "lighting",
			label: "Forced Color",
			description: "Color used when Lighting Mode is set to Forced or Hardware Breathing",
			min: "0",
			max: "360",
			type: "color",
			default: "#009bde",
		},
		{
			property: "hardwareBrightness",
			group: "lighting",
			label: "Hardware Brightness",
			description: "Hardware brightness level sent in the lighting report (1=Dim, 2=Medium, 3=Bright)",
			type: "combobox",
			values: ["Dim (1)", "Medium (2)", "Bright (3)"],
			default: "Bright (3)",
		},
		{
			property: "hardwareSpeed",
			group: "lighting",
			label: "Hardware Animation Speed",
			description: "Animation speed used by Hardware Breathing and Hardware Color Shift modes",
			type: "combobox",
			values: ["Slow (5)", "Medium (3)", "Fast (1)"],
			default: "Medium (3)",
		},
		{
			property: "minUpdateIntervalMs",
			group: "settings",
			label: "Min Update Interval (ms)",
			description: "Minimum interval between Canvas updates. Higher values prevent mouse cursor stutters and flash wear on animated effects.",
			type: "number",
			min: "150",
			max: "5000",
			step: "50",
			default: "600",
		},
		{
			property: "colorDeadzone",
			group: "settings",
			label: "Color Deadzone",
			description: "Skip sending updates when per-channel RGB delta is within this threshold. Larger values ignore minor gradient changes to avoid frequent writes.",
			type: "number",
			min: "0",
			max: "64",
			step: "2",
			default: "16",
		},
	];
}

export function DeviceMessages() {
	return [
		{
			property: "Anti-Freeze & Flash Protection",
			message: "MCU Write Rate-Limiting",
			tooltip: "Writing RGB updates too frequently can briefly pause cursor tracking on this Sinowealth MCU. Keep Min Update Interval >= 500 ms and Color Deadzone >= 16 for Canvas, or use Forced / Hardware modes for zero lag.",
		},
	];
}

const vLedNames = ["Mouse RGB"];
const vLedPositions = [[1, 1]];

export function LedNames() {
	return vLedNames;
}

export function LedPositions() {
	return vLedPositions;
}

const REPORT_ID = 0x03;
const REPORT_LENGTH = 64;
const CMD_WRITE_PROP = 0x06;
const PAYLOAD_LENGTH = 0x0A;

// pLights1 (index 42 = 0x2A). Register 0x17 (gLights) has no effect on FRC-ZMA-V1.0.0.0.
const PARAM_PROFILE_LIGHT = 0x2A;

const MODE_OFF = 0x00;
const MODE_CONSTANT = 0x01;
const MODE_BREATHING = 0x02;
const MODE_COLOR_SHIFT = 0x03;

const brightnessMap = {
	"Dim (1)": 1,
	"Medium (2)": 2,
	"Bright (3)": 3,
};

const speedMap = {
	"Slow (5)": 5,
	"Medium (3)": 3,
	"Fast (1)": 1,
};

let lastState = null;
let lastSendTimestamp = 0;

export function Initialize() {
	lastState = null;
	lastSendTimestamp = 0;
	device.log("Initialized Thunderbird Gaming Mouse (258A:0012)");
}

export function Render() {
	sendColors(null, false);
}

export function Shutdown(SystemSuspending) {
	sendColors(SystemSuspending ? "#000000" : shutdownColor, true);
}

function sendColors(overrideColor, forceSend) {
	const brightness = brightnessMap[hardwareBrightness] || 3;
	const speed = speedMap[hardwareSpeed] || 3;

	let rgb;
	let mode;

	if (overrideColor) {
		rgb = hexToRgb(overrideColor);
		mode = (rgb[0] === 0 && rgb[1] === 0 && rgb[2] === 0) ? MODE_OFF : MODE_CONSTANT;
	} else if (LightingMode === "Forced") {
		rgb = hexToRgb(forcedColor);
		mode = (rgb[0] === 0 && rgb[1] === 0 && rgb[2] === 0) ? MODE_OFF : MODE_CONSTANT;
	} else if (LightingMode === "Hardware Breathing") {
		rgb = hexToRgb(forcedColor);
		mode = (rgb[0] === 0 && rgb[1] === 0 && rgb[2] === 0) ? MODE_OFF : MODE_BREATHING;
	} else if (LightingMode === "Hardware Color Shift") {
		rgb = [0xFF, 0x00, 0x00];
		mode = MODE_COLOR_SHIFT;
	} else {
		rgb = device.color(1, 1);
		mode = (rgb[0] === 0 && rgb[1] === 0 && rgb[2] === 0) ? MODE_OFF : MODE_CONSTANT;
	}

	const r = rgb[0] & 0xFF;
	const g = rgb[1] & 0xFF;
	const b = rgb[2] & 0xFF;

	if (!forceSend && lastState !== null) {
		const sameConfig =
			lastState.mode === mode &&
			lastState.brightness === brightness &&
			lastState.speed === speed;

		if (sameConfig && mode === MODE_COLOR_SHIFT) {
			return;
		}

		const maxDelta = Math.max(
			Math.abs(r - lastState.r),
			Math.abs(g - lastState.g),
			Math.abs(b - lastState.b)
		);

		if (sameConfig && maxDelta <= Math.max(0, Number(colorDeadzone) || 0)) {
			return;
		}

		const minInterval = Math.max(150, Number(minUpdateIntervalMs) || 600);
		if (sameConfig && (Date.now() - lastSendTimestamp < minInterval)) {
			return;
		}
	}

	const packet = buildLightPacket(r, g, b, mode, brightness, speed);
	device.send_report(packet, REPORT_LENGTH);

	lastState = { r, g, b, mode, brightness, speed };
	lastSendTimestamp = Date.now();
}

function buildLightPacket(r, g, b, mode, brightness, speed) {
	const packet = new Array(REPORT_LENGTH).fill(0);

	// Header: Report ID (0x03), WriteProp (0x06), Magic (0xBB 0xAA), ParamID (0x2A LE), PayloadLen (10 LE)
	packet[0] = REPORT_ID;
	packet[1] = CMD_WRITE_PROP;
	packet[2] = 0xBB;
	packet[3] = 0xAA;
	packet[4] = PARAM_PROFILE_LIGHT & 0xFF;
	packet[5] = (PARAM_PROFILE_LIGHT >> 8) & 0xFF;
	packet[6] = PAYLOAD_LENGTH & 0xFF;
	packet[7] = (PAYLOAD_LENGTH >> 8) & 0xFF;

	// Payload (10 bytes): R, G, B, Mode, Reserved, Brightness, Speed, 0x00, 0x00, 0x00
	packet[8] = r & 0xFF;
	packet[9] = g & 0xFF;
	packet[10] = b & 0xFF;
	packet[11] = mode & 0xFF;
	packet[12] = 0x00;
	packet[13] = brightness & 0xFF;
	packet[14] = speed & 0xFF;
	packet[15] = 0x00;
	packet[16] = 0x00;
	packet[17] = 0x00;

	return packet;
}

function hexToRgb(hex) {
	const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
	if (!result) {
		return [0, 0, 0];
	}

	return [
		parseInt(result[1], 16),
		parseInt(result[2], 16),
		parseInt(result[3], 16),
	];
}
