/**
 * Cross-platform SoX command builders.
 *
 * On macOS/Linux, SoX installs `rec` and `play` shortcuts. The Windows
 * build only reliably ships `sox.exe`, where `rec`/`play` are equivalent to
 * `sox -t waveaudio default <args>` (record) and `sox <args> -t waveaudio default` (play).
 */

export interface SoxCommand {
  command: string;
  args: string[];
}

export const isWindows = process.platform === 'win32';

// Windows SoX does not auto-select a driver for `-d` ("no default audio device
// configured"), so name the waveaudio driver and its default device explicitly.
const WIN_DEVICE = ['-t', 'waveaudio', 'default'];

export const SOX_INSTALL_HINT = isWindows
  ? 'Install SoX: winget install ChrisBagwell.SoX (then reopen the terminal so PATH updates)'
  : 'Install SoX: brew install sox (macOS) or apt install sox libsox-fmt-all (Linux)';

/** Command used to probe whether SoX is available. */
export function soxProbeCommand(): SoxCommand {
  return isWindows
    ? { command: 'sox', args: ['--version'] }
    : { command: 'rec', args: ['--help'] };
}

/** Record from the default input device. `outputArgs` describe the output format. */
export function soxRecordCommand(outputArgs: string[]): SoxCommand {
  return isWindows
    ? { command: 'sox', args: ['-q', ...WIN_DEVICE, ...outputArgs] }
    : { command: 'rec', args: outputArgs };
}

/** Play `inputArgs` (format flags + file) on the default output device. */
export function soxPlayCommand(inputArgs: string[]): SoxCommand {
  return isWindows
    ? { command: 'sox', args: [...inputArgs, ...WIN_DEVICE] }
    : { command: 'play', args: inputArgs };
}
