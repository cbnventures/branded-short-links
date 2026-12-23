import { Logger } from '@cbnventures/nova/toolkit';

import { formatKeyHint } from '../../lib/key-hint.js';
import {
  appAccessUsernamePattern,
  controlCharacterPattern,
  hostNameInvalidCharacterPattern,
  leadingNamePunctuationPattern,
  localNetworkSuffixPattern,
  wideCharacterPattern,
  zeroWidthCharacterPattern,
} from '../../lib/regex.js';
import { printAddWorkerQrCode } from './access.js';
import { getCommandHint } from './config-io.js';

import type {
  Cli_Commands_KeyOutput_BoxWidth,
  Cli_Commands_KeyOutput_FormatAccessTokenCount_Count,
  Cli_Commands_KeyOutput_FormatAccessTokenCount_Returns,
  Cli_Commands_KeyOutput_GetDisplayWidth_Returns,
  Cli_Commands_KeyOutput_GetDisplayWidth_Text,
  Cli_Commands_KeyOutput_GetDisplayWidth_Width,
  Cli_Commands_KeyOutput_GetHostTokenName_HostName,
  Cli_Commands_KeyOutput_GetHostTokenName_Name,
  Cli_Commands_KeyOutput_GetHostTokenName_Returns,
  Cli_Commands_KeyOutput_GetHostTokenName_ShortName,
  Cli_Commands_KeyOutput_GetKeyChangeWarningLines_Names,
  Cli_Commands_KeyOutput_GetKeyChangeWarningLines_Returns,
  Cli_Commands_KeyOutput_HostNameInvalidCharacterRegex,
  Cli_Commands_KeyOutput_IsInteractiveTerminal_Returns,
  Cli_Commands_KeyOutput_LocalNetworkSuffixRegex,
  Cli_Commands_KeyOutput_PrintAccessTokenList_ConfigPath,
  Cli_Commands_KeyOutput_PrintAccessTokenList_EmptyMessage,
  Cli_Commands_KeyOutput_PrintAccessTokenList_Key,
  Cli_Commands_KeyOutput_PrintAccessTokenList_Lines,
  Cli_Commands_KeyOutput_PrintAccessTokenList_List,
  Cli_Commands_KeyOutput_PrintAccessTokenList_Notes,
  Cli_Commands_KeyOutput_PrintAccessTokenList_Owner,
  Cli_Commands_KeyOutput_PrintAccessTokenList_Returns,
  Cli_Commands_KeyOutput_PrintAccessTokenList_Table,
  Cli_Commands_KeyOutput_PrintAccessTokenList_Widths,
  Cli_Commands_KeyOutput_PrintAccessTokenList_WithRoles,
  Cli_Commands_KeyOutput_PrintActionNeeded_Box,
  Cli_Commands_KeyOutput_PrintActionNeeded_ConfigPath,
  Cli_Commands_KeyOutput_PrintActionNeeded_Entries,
  Cli_Commands_KeyOutput_PrintActionNeeded_Returns,
  Cli_Commands_KeyOutput_PrintFreshStartBlock_AddWorkerUrl,
  Cli_Commands_KeyOutput_PrintFreshStartBlock_Box,
  Cli_Commands_KeyOutput_PrintFreshStartBlock_Checked,
  Cli_Commands_KeyOutput_PrintFreshStartBlock_ConfigPath,
  Cli_Commands_KeyOutput_PrintFreshStartBlock_Name,
  Cli_Commands_KeyOutput_PrintFreshStartBlock_Returns,
  Cli_Commands_KeyOutput_PrintPurchaseNote_Returns,
  Cli_Commands_KeyOutput_PrintScanBlock_AddWorkerUrl,
  Cli_Commands_KeyOutput_PrintScanBlock_Name,
  Cli_Commands_KeyOutput_PrintScanBlock_Returns,
  Cli_Commands_KeyOutput_PurchaseNoteLines,
  Cli_Commands_KeyOutput_RemoveControlCharacters_Returns,
  Cli_Commands_KeyOutput_RemoveControlCharacters_Text,
  Cli_Commands_KeyOutput_RenderBox_Bottom,
  Cli_Commands_KeyOutput_RenderBox_InnerWidth,
  Cli_Commands_KeyOutput_RenderBox_Lines,
  Cli_Commands_KeyOutput_RenderBox_Middle,
  Cli_Commands_KeyOutput_RenderBox_Returns,
  Cli_Commands_KeyOutput_RenderBox_Text,
  Cli_Commands_KeyOutput_RenderBox_Title,
  Cli_Commands_KeyOutput_RenderBox_TitleWidth,
  Cli_Commands_KeyOutput_RenderBox_Top,
  Cli_Commands_KeyOutput_WideCharacterRegex,
  Cli_Commands_KeyOutput_WrapText_Candidate,
  Cli_Commands_KeyOutput_WrapText_Current,
  Cli_Commands_KeyOutput_WrapText_Lines,
  Cli_Commands_KeyOutput_WrapText_MaxWidth,
  Cli_Commands_KeyOutput_WrapText_Returns,
  Cli_Commands_KeyOutput_WrapText_Text,
  Cli_Commands_KeyOutput_ZeroWidthCharacterRegex,
} from '../../types/cli/commands/key-output.d.ts';

/**
 * CLI - Commands - Key Output - Box Width.
 *
 * Widest a boxed block may be, so it fits an 80-column terminal without the
 * terminal wrapping it.
 *
 * @since UNRELEASED
 */
const boxWidth: Cli_Commands_KeyOutput_BoxWidth = 80;

/**
 * CLI - Commands - Key Output - Host Name Invalid Character Regex.
 *
 * Finds every character of a host name that a token name can't use, so each can be
 * replaced with a hyphen.
 *
 * @since UNRELEASED
 */
const hostNameInvalidCharacterRegex: Cli_Commands_KeyOutput_HostNameInvalidCharacterRegex = new RegExp(hostNameInvalidCharacterPattern, 'g');

/**
 * CLI - Commands - Key Output - Local Network Suffix Regex.
 *
 * Finds one local network suffix at the end of a host name in any letter case, such as
 * ".local" or ".LAN", so the token name can leave it out.
 *
 * @since UNRELEASED
 */
const localNetworkSuffixRegex: Cli_Commands_KeyOutput_LocalNetworkSuffixRegex = new RegExp(localNetworkSuffixPattern, 'i');

/**
 * CLI - Commands - Key Output - Wide Character Regex.
 *
 * Matches one character a terminal draws two columns wide. It needs the unicode flag
 * for its code point ranges and emoji property.
 *
 * @since UNRELEASED
 */
const wideCharacterRegex: Cli_Commands_KeyOutput_WideCharacterRegex = new RegExp(wideCharacterPattern, 'u');

/**
 * CLI - Commands - Key Output - Zero Width Character Regex.
 *
 * Matches one character a terminal draws with no width. It needs the unicode flag for
 * its character properties.
 *
 * @since UNRELEASED
 */
const zeroWidthCharacterRegex: Cli_Commands_KeyOutput_ZeroWidthCharacterRegex = new RegExp(zeroWidthCharacterPattern, 'u');

/**
 * CLI - Commands - Key Output - Purchase Note Lines.
 *
 * The note shown before anyone confirms Database mode, so nobody switches without
 * knowing that editing in the apps is a one-time purchase. It names no price.
 *
 * @since UNRELEASED
 */
const purchaseNoteLines: Cli_Commands_KeyOutput_PurchaseNoteLines = [
  'Note: Creating and editing links, trackers and access tokens in the',
  'Branded Short Links apps is a one-time in-app purchase. Viewing links and',
  'clicks in the apps, the demo, Config mode and everything in this terminal',
  'stay free.',
  'You can try every editing screen for free first: in the app, choose',
  '"Try the Demo" to open the Demo Worker.',
];

/**
 * CLI - Commands - Key Output - Format Access Token Count.
 *
 * Counts access tokens in words, with the plural only when there is more than one,
 * as in "1 access token" or "2 access tokens".
 *
 * @param {Cli_Commands_KeyOutput_FormatAccessTokenCount_Count} count - Count.
 *
 * @returns {Cli_Commands_KeyOutput_FormatAccessTokenCount_Returns}
 *
 * @since UNRELEASED
 */
function formatAccessTokenCount(count: Cli_Commands_KeyOutput_FormatAccessTokenCount_Count): Cli_Commands_KeyOutput_FormatAccessTokenCount_Returns {
  return (count === 1) ? '1 access token' : `${String(count)} access tokens`;
}

/**
 * CLI - Commands - Key Output - Get Display Width.
 *
 * Measures how many terminal columns text takes: wide characters and emoji count
 * as 2, combining marks and joiners as 0, everything else as 1.
 *
 * @param {Cli_Commands_KeyOutput_GetDisplayWidth_Text} text - Text.
 *
 * @returns {Cli_Commands_KeyOutput_GetDisplayWidth_Returns}
 *
 * @since UNRELEASED
 */
function getDisplayWidth(text: Cli_Commands_KeyOutput_GetDisplayWidth_Text): Cli_Commands_KeyOutput_GetDisplayWidth_Returns {
  let width: Cli_Commands_KeyOutput_GetDisplayWidth_Width = 0;

  for (const character of text) {
    if (zeroWidthCharacterRegex.test(character) === true) {
      continue;
    }

    width += (wideCharacterRegex.test(character) === true) ? 2 : 1;
  }

  return width;
}

/**
 * CLI - Commands - Key Output - Get Host Token Name.
 *
 * Turns a host name into an access token name: without one local network suffix such
 * as ".local", lowercased, with characters it can't use turned into hyphens, else "admin".
 *
 * @param {Cli_Commands_KeyOutput_GetHostTokenName_HostName} hostName - Host name.
 *
 * @returns {Cli_Commands_KeyOutput_GetHostTokenName_Returns}
 *
 * @since UNRELEASED
 */
function getHostTokenName(hostName: Cli_Commands_KeyOutput_GetHostTokenName_HostName): Cli_Commands_KeyOutput_GetHostTokenName_Returns {
  const shortName: Cli_Commands_KeyOutput_GetHostTokenName_ShortName = hostName.replace(localNetworkSuffixRegex, '');
  const name: Cli_Commands_KeyOutput_GetHostTokenName_Name = ((shortName !== '') ? shortName : hostName)
    .toLowerCase()
    .replace(hostNameInvalidCharacterRegex, '-')
    .replace(leadingNamePunctuationPattern, '')
    .slice(0, 64);

  return (appAccessUsernamePattern.test(name) === true) ? name : 'admin';
}

/**
 * CLI - Commands - Key Output - Get Key Change Warning Lines.
 *
 * The lines shown before a key change the person didn't ask for, naming every
 * access token whose key will change.
 *
 * @param {Cli_Commands_KeyOutput_GetKeyChangeWarningLines_Names} names - Names.
 *
 * @returns {Cli_Commands_KeyOutput_GetKeyChangeWarningLines_Returns}
 *
 * @since UNRELEASED
 */
function getKeyChangeWarningLines(names: Cli_Commands_KeyOutput_GetKeyChangeWarningLines_Names): Cli_Commands_KeyOutput_GetKeyChangeWarningLines_Returns {
  return [
    `Access keys will change for ${formatAccessTokenCount(names['length'])}: ${names.join(', ')}.`,
    'Apps using them will lose access to this Worker until they scan a new QR code.',
    'You\'ll get the QR codes right after the deploy.',
  ];
}

/**
 * CLI - Commands - Key Output - Is Interactive Terminal.
 *
 * Tells whether a person is at a terminal. Key changes and Database-mode commands
 * never run without one, because CI logs would carry the keys.
 *
 * @returns {Cli_Commands_KeyOutput_IsInteractiveTerminal_Returns}
 *
 * @since UNRELEASED
 */
function isInteractiveTerminal(): Cli_Commands_KeyOutput_IsInteractiveTerminal_Returns {
  return process.stdin['isTTY'] === true && process.stdout['isTTY'] === true;
}

/**
 * CLI - Commands - Key Output - Print Access Token List.
 *
 * Prints access tokens as a table with the last 4 characters of each key, never a full
 * key, and a note for each kind of missing ending. Database mode adds the Role column
 * and marks terminal tokens; an empty list says how to add one.
 *
 * @param {Cli_Commands_KeyOutput_PrintAccessTokenList_ConfigPath} configPath - Config path.
 * @param {Cli_Commands_KeyOutput_PrintAccessTokenList_List}       list       - List.
 *
 * @returns {Cli_Commands_KeyOutput_PrintAccessTokenList_Returns}
 *
 * @since UNRELEASED
 */
function printAccessTokenList(configPath: Cli_Commands_KeyOutput_PrintAccessTokenList_ConfigPath, list: Cli_Commands_KeyOutput_PrintAccessTokenList_List): Cli_Commands_KeyOutput_PrintAccessTokenList_Returns {
  const withRoles: Cli_Commands_KeyOutput_PrintAccessTokenList_WithRoles = list['mode'] === 'database';

  if (list['rows']['length'] === 0) {
    const emptyMessage: Cli_Commands_KeyOutput_PrintAccessTokenList_EmptyMessage = (withRoles === true) ? 'No access tokens found.' : 'No app access users found.';

    Logger.info(`${emptyMessage} Run "${getCommandHint(configPath, 'access add <username>')}" to add one.`);

    return;
  }

  const table: Cli_Commands_KeyOutput_PrintAccessTokenList_Table = [
    [
      'Username',
      ...((withRoles === true) ? ['Role'] : []),
      'Key',
    ],
    ...list['rows'].map((row) => {
      let owner: Cli_Commands_KeyOutput_PrintAccessTokenList_Owner = '';
      let key: Cli_Commands_KeyOutput_PrintAccessTokenList_Key = '—';

      if (row['owner'] === 'this-computer') {
        owner = ' (this computer)';
      } else if (row['owner'] === 'another-computer') {
        owner = ' (another computer)';
      }

      if (row['keyHint'] !== undefined) {
        key = formatKeyHint(row['keyHint']);
      } else if (row['shortKey'] === true) {
        key = 'old short key';
      }

      // Names and roles come back from the database, so control characters never reach the terminal.
      return [
        `${removeControlCharacters(row['username'])}${owner}`,
        ...((withRoles === true) ? [removeControlCharacters(row['role'] ?? '')] : []),
        key,
      ];
    }),
  ];
  const widths: Cli_Commands_KeyOutput_PrintAccessTokenList_Widths = (table[0] ?? []).map((_cell, column) => Math.max(...table.map((cells) => getDisplayWidth(cells[column] ?? ''))));
  const lines: Cli_Commands_KeyOutput_PrintAccessTokenList_Lines = table.map((cells) => cells.map((cell, column) => {
    // The last column is never padded, so no line ends in spaces.
    if (column === cells['length'] - 1) {
      return cell;
    }

    return `${cell}${' '.repeat((widths[column] ?? 0) - getDisplayWidth(cell))}`;
  }).join('  '));
  const notes: Cli_Commands_KeyOutput_PrintAccessTokenList_Notes = [];

  if (list['keyHintsSaved'] === false) {
    notes.push(`This Worker's database doesn't save key endings yet. Run "${getCommandHint(configPath, 'deploy')}" to update it.`);
  } else if (list['rows'].some((row) => row['keyHint'] === undefined && row['shortKey'] === false) === true) {
    notes.push(`— means this key was made before key endings were saved. To see its ending, give it a new key with "${getCommandHint(configPath, 'access rotate <username>')}". Devices using the old key lose access until they scan the new QR code.`);

    // Terminal tokens have no QR code, so the computer that signs in with one has to rotate it.
    if (list['rows'].some((row) => row['keyHint'] === undefined && row['owner'] === 'another-computer') === true) {
      notes.push('For a token marked (another computer), run that command on that computer.');
    }
  }

  if (list['rows'].some((row) => row['shortKey'] === true) === true) {
    notes.push(`Old short keys get a new bsl_ key the next time you run "${getCommandHint(configPath, 'deploy')}". Devices using them then need to scan the new QR code.`);
  }

  process.stdout.write(`${lines.join('\n')}\n`);

  // The notes go to stderr, so a pipe gets only the table.
  if (notes['length'] > 0) {
    process.stderr.write(`\n${notes.join('\n')}\n`);
  }

  return;
}

/**
 * CLI - Commands - Key Output - Print Action Needed.
 *
 * Prints the boxed warning, then each access token's scan line and QR code, then
 * the reminder to get a missed one again. Callers print it last, so it can't scroll away.
 *
 * @param {Cli_Commands_KeyOutput_PrintActionNeeded_Entries}    entries    - Entries.
 * @param {Cli_Commands_KeyOutput_PrintActionNeeded_ConfigPath} configPath - Config path.
 *
 * @returns {Cli_Commands_KeyOutput_PrintActionNeeded_Returns}
 *
 * @since UNRELEASED
 */
function printActionNeeded(entries: Cli_Commands_KeyOutput_PrintActionNeeded_Entries, configPath: Cli_Commands_KeyOutput_PrintActionNeeded_ConfigPath): Cli_Commands_KeyOutput_PrintActionNeeded_Returns {
  const box: Cli_Commands_KeyOutput_PrintActionNeeded_Box = renderBox('ACTION NEEDED: SCAN THESE QR CODES NOW', `Access keys changed for ${formatAccessTokenCount(entries['length'])}. Apps using them can't reach this Worker until they scan the new QR code.`);

  process.stdout.write(`\n${box}\n`);

  for (const entry of entries) {
    process.stdout.write('\n');

    printScanBlock(entry['name'], entry['addWorkerUrl']);
  }

  process.stdout.write(`Missed one? Run "${getCommandHint(configPath, 'access qr <name>')}" to get its QR code again.\n`);

  return;
}

/**
 * CLI - Commands - Key Output - Print Fresh Start Block.
 *
 * Prints the block that ends rotate-pepper: the warning box, the one new Admin QR code,
 * and either the "Missed one?" line or, when the token couldn't be checked, a label.
 *
 * @param {Cli_Commands_KeyOutput_PrintFreshStartBlock_Name}         name         - Name.
 * @param {Cli_Commands_KeyOutput_PrintFreshStartBlock_AddWorkerUrl} addWorkerUrl - Add worker url.
 * @param {Cli_Commands_KeyOutput_PrintFreshStartBlock_Checked}      checked      - Checked.
 * @param {Cli_Commands_KeyOutput_PrintFreshStartBlock_ConfigPath}   configPath   - Config path.
 *
 * @returns {Cli_Commands_KeyOutput_PrintFreshStartBlock_Returns}
 *
 * @since UNRELEASED
 */
function printFreshStartBlock(name: Cli_Commands_KeyOutput_PrintFreshStartBlock_Name, addWorkerUrl: Cli_Commands_KeyOutput_PrintFreshStartBlock_AddWorkerUrl, checked: Cli_Commands_KeyOutput_PrintFreshStartBlock_Checked, configPath: Cli_Commands_KeyOutput_PrintFreshStartBlock_ConfigPath): Cli_Commands_KeyOutput_PrintFreshStartBlock_Returns {
  const box: Cli_Commands_KeyOutput_PrintFreshStartBlock_Box = renderBox('ACTION NEEDED: SCAN THIS QR CODE NOW', 'Old access keys stop working. Scan this QR code to sign in as an Admin, then re-create other access tokens in the app.');

  process.stdout.write(`\n${box}\n\n`);

  printScanBlock(name, addWorkerUrl);

  process.stdout.write((checked === true) ? `Missed one? Run "${getCommandHint(configPath, 'access qr <name>')}" to get its QR code again.\n` : 'This Admin token couldn\'t be checked yet. If it still doesn\'t work in a minute, run the same command again.\n');

  return;
}

/**
 * CLI - Commands - Key Output - Print Purchase Note.
 *
 * Writes the purchase note above a Database-mode confirmation, with a blank line
 * before and after it.
 *
 * @returns {Cli_Commands_KeyOutput_PrintPurchaseNote_Returns}
 *
 * @since UNRELEASED
 */
function printPurchaseNote(): Cli_Commands_KeyOutput_PrintPurchaseNote_Returns {
  process.stdout.write(`\n${purchaseNoteLines.join('\n')}\n\n`);

  return;
}

/**
 * CLI - Commands - Key Output - Print Scan Block.
 *
 * Writes the one plain line naming the access token, then its QR code, straight
 * to the terminal and never to a logger, because both carry the key.
 *
 * @param {Cli_Commands_KeyOutput_PrintScanBlock_Name}         name         - Name.
 * @param {Cli_Commands_KeyOutput_PrintScanBlock_AddWorkerUrl} addWorkerUrl - Add worker url.
 *
 * @returns {Cli_Commands_KeyOutput_PrintScanBlock_Returns}
 *
 * @since UNRELEASED
 */
function printScanBlock(name: Cli_Commands_KeyOutput_PrintScanBlock_Name, addWorkerUrl: Cli_Commands_KeyOutput_PrintScanBlock_AddWorkerUrl): Cli_Commands_KeyOutput_PrintScanBlock_Returns {
  process.stdout.write(`Open Branded Short Links on every device that uses ${name} and scan this QR code.\n`);

  printAddWorkerQrCode(addWorkerUrl);

  return;
}

/**
 * CLI - Commands - Key Output - Remove Control Characters.
 *
 * Drops control characters from text that comes from outside, such as Cloudflare account
 * names or token names read back from the auth database, before the terminal shows it.
 *
 * @param {Cli_Commands_KeyOutput_RemoveControlCharacters_Text} text - Text.
 *
 * @returns {Cli_Commands_KeyOutput_RemoveControlCharacters_Returns}
 *
 * @since UNRELEASED
 */
function removeControlCharacters(text: Cli_Commands_KeyOutput_RemoveControlCharacters_Text): Cli_Commands_KeyOutput_RemoveControlCharacters_Returns {
  return Array.from(text).filter((character) => controlCharacterPattern.test(character) === false).join('');
}

/**
 * CLI - Commands - Key Output - Render Box.
 *
 * Draws a title and wrapped text in a light box. Every line is measured by display
 * width and padded to the longest, and the text wraps to fit an 80-column terminal.
 *
 * @param {Cli_Commands_KeyOutput_RenderBox_Title} title - Title.
 * @param {Cli_Commands_KeyOutput_RenderBox_Text}  text  - Text.
 *
 * @returns {Cli_Commands_KeyOutput_RenderBox_Returns}
 *
 * @since UNRELEASED
 */
function renderBox(title: Cli_Commands_KeyOutput_RenderBox_Title, text: Cli_Commands_KeyOutput_RenderBox_Text): Cli_Commands_KeyOutput_RenderBox_Returns {
  const lines: Cli_Commands_KeyOutput_RenderBox_Lines = wrapText(text, boxWidth - 4);
  const titleWidth: Cli_Commands_KeyOutput_RenderBox_TitleWidth = getDisplayWidth(title);
  const innerWidth: Cli_Commands_KeyOutput_RenderBox_InnerWidth = Math.max(titleWidth + 2, ...lines.map((line) => getDisplayWidth(line)));
  const top: Cli_Commands_KeyOutput_RenderBox_Top = `┌─ ${title} ${'─'.repeat(innerWidth - titleWidth - 1)}┐`;
  const middle: Cli_Commands_KeyOutput_RenderBox_Middle = lines.map((line) => `│ ${line}${' '.repeat(innerWidth - getDisplayWidth(line))} │`);
  const bottom: Cli_Commands_KeyOutput_RenderBox_Bottom = `└${'─'.repeat(innerWidth + 2)}┘`;

  return [
    top,
    ...middle,
    bottom,
  ].join('\n');
}

/**
 * CLI - Commands - Key Output - Wrap Text.
 *
 * Breaks text into lines no wider than the given display width, at spaces. A single
 * word wider than the limit keeps its own line.
 *
 * @param {Cli_Commands_KeyOutput_WrapText_Text}     text     - Text.
 * @param {Cli_Commands_KeyOutput_WrapText_MaxWidth} maxWidth - Max width.
 *
 * @returns {Cli_Commands_KeyOutput_WrapText_Returns}
 *
 * @since UNRELEASED
 */
function wrapText(text: Cli_Commands_KeyOutput_WrapText_Text, maxWidth: Cli_Commands_KeyOutput_WrapText_MaxWidth): Cli_Commands_KeyOutput_WrapText_Returns {
  const lines: Cli_Commands_KeyOutput_WrapText_Lines = [];
  let current: Cli_Commands_KeyOutput_WrapText_Current = '';

  for (const word of text.split(' ')) {
    const candidate: Cli_Commands_KeyOutput_WrapText_Candidate = (current === '') ? word : `${current} ${word}`;

    if (current !== '' && getDisplayWidth(candidate) > maxWidth) {
      lines.push(current);

      current = word;

      continue;
    }

    current = candidate;
  }

  lines.push(current);

  return lines;
}

export {
  formatAccessTokenCount,
  getDisplayWidth,
  getHostTokenName,
  getKeyChangeWarningLines,
  isInteractiveTerminal,
  printAccessTokenList,
  printActionNeeded,
  printFreshStartBlock,
  printPurchaseNote,
  printScanBlock,
  purchaseNoteLines,
  removeControlCharacters,
  renderBox,
  wrapText,
};
