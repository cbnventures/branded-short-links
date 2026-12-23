import type { Lib_Schema_LinkItemConfig } from '../../lib/schema.d.ts';
import type {
  Shared_ContentHttpResponse,
  Shared_ContentLinkOptions,
  Shared_ContentTrackerFieldRule,
  Shared_ContentTrackerOptions,
  Shared_ContentTrackerType,
  Shared_MenuLink,
  Shared_MenuTracker,
} from '../../shared.d.ts';

/**
 * CLI - Commands - Content Commands - HTTP Responses.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_ContentCommands_HttpResponses = Shared_ContentHttpResponse[];

/**
 * CLI - Commands - Content Commands - Tracker Field Rules.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_ContentCommands_TrackerFieldRules = Record<Shared_ContentTrackerType, Shared_ContentTrackerFieldRule[]>;

/**
 * CLI - Commands - Content Commands - Tracker Types.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_ContentCommands_TrackerTypes = Shared_ContentTrackerType[];

/**
 * CLI - Commands - Content Commands - Back Up Config.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_ContentCommands_BackUpConfig_ConfigPath = string;

export type Cli_Commands_ContentCommands_BackUpConfig_Returns = void;

/**
 * CLI - Commands - Content Commands - Check Field.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_ContentCommands_CheckField_Value = string;

export type Cli_Commands_ContentCommands_CheckField_Rule = Shared_ContentTrackerFieldRule;

export type Cli_Commands_ContentCommands_CheckField_Flag = string;

export type Cli_Commands_ContentCommands_CheckField_Returns = string | undefined;

/**
 * CLI - Commands - Content Commands - Check Redirect URL.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_ContentCommands_CheckRedirectUrl_Value = string | undefined;

export type Cli_Commands_ContentCommands_CheckRedirectUrl_Returns = string;

/**
 * CLI - Commands - Content Commands - Check Shortcode.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_ContentCommands_CheckShortcode_Value = string;

export type Cli_Commands_ContentCommands_CheckShortcode_Returns = string;

/**
 * CLI - Commands - Content Commands - Find Link.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_ContentCommands_FindLink_ConfigPath = string;

export type Cli_Commands_ContentCommands_FindLink_Shortcode = string;

export type Cli_Commands_ContentCommands_FindLink_Returns = Promise<Shared_MenuLink>;

export type Cli_Commands_ContentCommands_FindLink_Found = Shared_MenuLink | undefined;

/**
 * CLI - Commands - Content Commands - Find Tracker.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_ContentCommands_FindTracker_ConfigPath = string;

export type Cli_Commands_ContentCommands_FindTracker_Name = string;

export type Cli_Commands_ContentCommands_FindTracker_Returns = Promise<Shared_MenuTracker>;

export type Cli_Commands_ContentCommands_FindTracker_Found = Shared_MenuTracker | undefined;

/**
 * CLI - Commands - Content Commands - Is URL.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_ContentCommands_IsUrl_Value = string;

export type Cli_Commands_ContentCommands_IsUrl_Returns = boolean;

/**
 * CLI - Commands - Content Commands - Parse HTTP Response.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_ContentCommands_ParseHttpResponse_Value = string;

export type Cli_Commands_ContentCommands_ParseHttpResponse_Returns = Shared_ContentHttpResponse;

export type Cli_Commands_ContentCommands_ParseHttpResponse_Code = Shared_ContentHttpResponse | undefined;

/**
 * CLI - Commands - Content Commands - Read Tracker Fields.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_ContentCommands_ReadTrackerFields_Type = Shared_ContentTrackerType;

export type Cli_Commands_ContentCommands_ReadTrackerFields_Options = Shared_ContentTrackerOptions;

export type Cli_Commands_ContentCommands_ReadTrackerFields_Required = boolean;

export type Cli_Commands_ContentCommands_ReadTrackerFields_Returns = Record<string, string>;

export type Cli_Commands_ContentCommands_ReadTrackerFields_Rules = Shared_ContentTrackerFieldRule[];

export type Cli_Commands_ContentCommands_ReadTrackerFields_Fields = Record<string, string>;

export type Cli_Commands_ContentCommands_ReadTrackerFields_AllFlags = Record<string, string>;

export type Cli_Commands_ContentCommands_ReadTrackerFields_Rule = Shared_ContentTrackerFieldRule | undefined;

export type Cli_Commands_ContentCommands_ReadTrackerFields_Flag = string;

export type Cli_Commands_ContentCommands_ReadTrackerFields_Value = string | undefined;

export type Cli_Commands_ContentCommands_ReadTrackerFields_Checked = string | undefined;

/**
 * CLI - Commands - Content Commands - Report Saved.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_ContentCommands_ReportSaved_ConfigPath = string;

export type Cli_Commands_ContentCommands_ReportSaved_Saved = boolean;

export type Cli_Commands_ContentCommands_ReportSaved_Message = string;

export type Cli_Commands_ContentCommands_ReportSaved_Returns = void;

/**
 * CLI - Commands - Content Commands - Require Tracker Type.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_ContentCommands_RequireTrackerType_Value = string | undefined;

export type Cli_Commands_ContentCommands_RequireTrackerType_Returns = Shared_ContentTrackerType;

export type Cli_Commands_ContentCommands_RequireTrackerType_Type = Shared_ContentTrackerType | undefined;

/**
 * CLI - Commands - Content Commands - Run Links Add.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_ContentCommands_RunLinksAdd_ConfigPath = string;

export type Cli_Commands_ContentCommands_RunLinksAdd_Shortcode = string;

export type Cli_Commands_ContentCommands_RunLinksAdd_Options = Shared_ContentLinkOptions;

export type Cli_Commands_ContentCommands_RunLinksAdd_Returns = Promise<void>;

export type Cli_Commands_ContentCommands_RunLinksAdd_CheckedShortcode = string;

export type Cli_Commands_ContentCommands_RunLinksAdd_RedirectUrl = string;

export type Cli_Commands_ContentCommands_RunLinksAdd_HttpResponse = Shared_ContentHttpResponse;

/**
 * CLI - Commands - Content Commands - Run Links Edit.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_ContentCommands_RunLinksEdit_ConfigPath = string;

export type Cli_Commands_ContentCommands_RunLinksEdit_Shortcode = string;

export type Cli_Commands_ContentCommands_RunLinksEdit_Options = Shared_ContentLinkOptions;

export type Cli_Commands_ContentCommands_RunLinksEdit_Returns = Promise<void>;

export type Cli_Commands_ContentCommands_RunLinksEdit_Updates = Partial<Lib_Schema_LinkItemConfig>;

export type Cli_Commands_ContentCommands_RunLinksEdit_Current = Shared_MenuLink;

export type Cli_Commands_ContentCommands_RunLinksEdit_Saved = boolean;

/**
 * CLI - Commands - Content Commands - Run Links Remove.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_ContentCommands_RunLinksRemove_ConfigPath = string;

export type Cli_Commands_ContentCommands_RunLinksRemove_Shortcode = string;

export type Cli_Commands_ContentCommands_RunLinksRemove_Returns = Promise<void>;

export type Cli_Commands_ContentCommands_RunLinksRemove_Current = Shared_MenuLink;

export type Cli_Commands_ContentCommands_RunLinksRemove_Saved = boolean;

/**
 * CLI - Commands - Content Commands - Run Trackers Add.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_ContentCommands_RunTrackersAdd_ConfigPath = string;

export type Cli_Commands_ContentCommands_RunTrackersAdd_Name = string;

export type Cli_Commands_ContentCommands_RunTrackersAdd_Options = Shared_ContentTrackerOptions;

export type Cli_Commands_ContentCommands_RunTrackersAdd_Returns = Promise<void>;

export type Cli_Commands_ContentCommands_RunTrackersAdd_Type = Shared_ContentTrackerType;

export type Cli_Commands_ContentCommands_RunTrackersAdd_Fields = Record<string, string>;

/**
 * CLI - Commands - Content Commands - Run Trackers Edit.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_ContentCommands_RunTrackersEdit_ConfigPath = string;

export type Cli_Commands_ContentCommands_RunTrackersEdit_Name = string;

export type Cli_Commands_ContentCommands_RunTrackersEdit_Options = Shared_ContentTrackerOptions;

export type Cli_Commands_ContentCommands_RunTrackersEdit_Returns = Promise<void>;

export type Cli_Commands_ContentCommands_RunTrackersEdit_Current = Shared_MenuTracker;

export type Cli_Commands_ContentCommands_RunTrackersEdit_NewType = Shared_ContentTrackerType;

export type Cli_Commands_ContentCommands_RunTrackersEdit_Saved = boolean;

export type Cli_Commands_ContentCommands_RunTrackersEdit_Fields = Record<string, string>;

export type Cli_Commands_ContentCommands_RunTrackersEdit_Updates = Record<string, string>;

/**
 * CLI - Commands - Content Commands - Run Trackers Remove.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_ContentCommands_RunTrackersRemove_ConfigPath = string;

export type Cli_Commands_ContentCommands_RunTrackersRemove_Name = string;

export type Cli_Commands_ContentCommands_RunTrackersRemove_Returns = Promise<void>;

export type Cli_Commands_ContentCommands_RunTrackersRemove_Current = Shared_MenuTracker;

export type Cli_Commands_ContentCommands_RunTrackersRemove_Saved = boolean;
