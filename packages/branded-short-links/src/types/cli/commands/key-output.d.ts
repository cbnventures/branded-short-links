import type { Shared_AccessTokenList } from '../../shared.d.ts';

/**
 * CLI - Commands - Key Output - Box Width.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_KeyOutput_BoxWidth = number;

/**
 * CLI - Commands - Key Output - Host Name Invalid Character Regex.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_KeyOutput_HostNameInvalidCharacterRegex = RegExp;

/**
 * CLI - Commands - Key Output - Local Network Suffix Regex.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_KeyOutput_LocalNetworkSuffixRegex = RegExp;

/**
 * CLI - Commands - Key Output - Wide Character Regex.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_KeyOutput_WideCharacterRegex = RegExp;

/**
 * CLI - Commands - Key Output - Zero Width Character Regex.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_KeyOutput_ZeroWidthCharacterRegex = RegExp;

/**
 * CLI - Commands - Key Output - Purchase Note Lines.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_KeyOutput_PurchaseNoteLines = string[];

/**
 * CLI - Commands - Key Output - Format Access Token Count.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_KeyOutput_FormatAccessTokenCount_Count = number;

export type Cli_Commands_KeyOutput_FormatAccessTokenCount_Returns = string;

/**
 * CLI - Commands - Key Output - Get Display Width.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_KeyOutput_GetDisplayWidth_Text = string;

export type Cli_Commands_KeyOutput_GetDisplayWidth_Returns = number;

export type Cli_Commands_KeyOutput_GetDisplayWidth_Width = number;

/**
 * CLI - Commands - Key Output - Get Host Token Name.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_KeyOutput_GetHostTokenName_HostName = string;

export type Cli_Commands_KeyOutput_GetHostTokenName_Returns = string;

export type Cli_Commands_KeyOutput_GetHostTokenName_ShortName = string;

export type Cli_Commands_KeyOutput_GetHostTokenName_Name = string;

/**
 * CLI - Commands - Key Output - Get Key Change Warning Lines.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_KeyOutput_GetKeyChangeWarningLines_Names = string[];

export type Cli_Commands_KeyOutput_GetKeyChangeWarningLines_Returns = string[];

/**
 * CLI - Commands - Key Output - Is Interactive Terminal.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_KeyOutput_IsInteractiveTerminal_Returns = boolean;

/**
 * CLI - Commands - Key Output - Print Access Token List.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_KeyOutput_PrintAccessTokenList_ConfigPath = string;

export type Cli_Commands_KeyOutput_PrintAccessTokenList_List = Shared_AccessTokenList;

export type Cli_Commands_KeyOutput_PrintAccessTokenList_Returns = void;

export type Cli_Commands_KeyOutput_PrintAccessTokenList_WithRoles = boolean;

export type Cli_Commands_KeyOutput_PrintAccessTokenList_EmptyMessage = string;

export type Cli_Commands_KeyOutput_PrintAccessTokenList_Table_Cells = string[];

export type Cli_Commands_KeyOutput_PrintAccessTokenList_Table = Cli_Commands_KeyOutput_PrintAccessTokenList_Table_Cells[];

export type Cli_Commands_KeyOutput_PrintAccessTokenList_Owner = string;

export type Cli_Commands_KeyOutput_PrintAccessTokenList_Key = string;

export type Cli_Commands_KeyOutput_PrintAccessTokenList_Widths = number[];

export type Cli_Commands_KeyOutput_PrintAccessTokenList_Lines = string[];

export type Cli_Commands_KeyOutput_PrintAccessTokenList_Notes = string[];

/**
 * CLI - Commands - Key Output - Print Action Needed.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_KeyOutput_PrintActionNeeded_Entry_Name = string;

export type Cli_Commands_KeyOutput_PrintActionNeeded_Entry_AddWorkerUrl = string;

export type Cli_Commands_KeyOutput_PrintActionNeeded_Entry = {
  name: Cli_Commands_KeyOutput_PrintActionNeeded_Entry_Name;
  addWorkerUrl: Cli_Commands_KeyOutput_PrintActionNeeded_Entry_AddWorkerUrl;
};

export type Cli_Commands_KeyOutput_PrintActionNeeded_Entries = Cli_Commands_KeyOutput_PrintActionNeeded_Entry[];

export type Cli_Commands_KeyOutput_PrintActionNeeded_ConfigPath = string;

export type Cli_Commands_KeyOutput_PrintActionNeeded_Returns = void;

export type Cli_Commands_KeyOutput_PrintActionNeeded_Box = string;

/**
 * CLI - Commands - Key Output - Print Fresh Start Block.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_KeyOutput_PrintFreshStartBlock_Name = string;

export type Cli_Commands_KeyOutput_PrintFreshStartBlock_AddWorkerUrl = string;

export type Cli_Commands_KeyOutput_PrintFreshStartBlock_Checked = boolean;

export type Cli_Commands_KeyOutput_PrintFreshStartBlock_ConfigPath = string;

export type Cli_Commands_KeyOutput_PrintFreshStartBlock_Returns = void;

export type Cli_Commands_KeyOutput_PrintFreshStartBlock_Box = string;

/**
 * CLI - Commands - Key Output - Print Purchase Note.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_KeyOutput_PrintPurchaseNote_Returns = void;

/**
 * CLI - Commands - Key Output - Print Scan Block.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_KeyOutput_PrintScanBlock_Name = string;

export type Cli_Commands_KeyOutput_PrintScanBlock_AddWorkerUrl = string;

export type Cli_Commands_KeyOutput_PrintScanBlock_Returns = void;

/**
 * CLI - Commands - Key Output - Remove Control Characters.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_KeyOutput_RemoveControlCharacters_Text = string;

export type Cli_Commands_KeyOutput_RemoveControlCharacters_Returns = string;

/**
 * CLI - Commands - Key Output - Render Box.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_KeyOutput_RenderBox_Title = string;

export type Cli_Commands_KeyOutput_RenderBox_Text = string;

export type Cli_Commands_KeyOutput_RenderBox_Returns = string;

export type Cli_Commands_KeyOutput_RenderBox_Lines = string[];

export type Cli_Commands_KeyOutput_RenderBox_TitleWidth = number;

export type Cli_Commands_KeyOutput_RenderBox_InnerWidth = number;

export type Cli_Commands_KeyOutput_RenderBox_Top = string;

export type Cli_Commands_KeyOutput_RenderBox_Middle = string[];

export type Cli_Commands_KeyOutput_RenderBox_Bottom = string;

/**
 * CLI - Commands - Key Output - Wrap Text.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_KeyOutput_WrapText_Text = string;

export type Cli_Commands_KeyOutput_WrapText_MaxWidth = number;

export type Cli_Commands_KeyOutput_WrapText_Returns = string[];

export type Cli_Commands_KeyOutput_WrapText_Lines = string[];

export type Cli_Commands_KeyOutput_WrapText_Current = string;

export type Cli_Commands_KeyOutput_WrapText_Candidate = string;
