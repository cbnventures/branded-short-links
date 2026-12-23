import type {
  Shared_CliAccessToken,
  Shared_CloudflareD1Result,
  Shared_CloudflareD1Result_Row,
  Shared_DatabaseRemote,
  Shared_FencedRead,
  Shared_OpenedDatabaseMode,
} from '../../shared.d.ts';

/**
 * CLI - Commands - Database Pepper - Backoff Waits.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabasePepper_BackoffWaits = number[];

/**
 * CLI - Commands - Database Pepper - Check New Admin.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabasePepper_CheckNewAdmin_Host = string;

export type Cli_Commands_DatabasePepper_CheckNewAdmin_Name = string;

export type Cli_Commands_DatabasePepper_CheckNewAdmin_Key = string;

export type Cli_Commands_DatabasePepper_CheckNewAdmin_Attempt = number;

export type Cli_Commands_DatabasePepper_CheckNewAdmin_Returns = Promise<boolean>;

export type Cli_Commands_DatabasePepper_CheckNewAdmin_Wait = number | undefined;

/**
 * CLI - Commands - Database Pepper - Rotate Database Pepper.
 *
 * @since UNRELEASED
 */
export type Cli_Commands_DatabasePepper_RotateDatabasePepper_ConfigPath = string;

export type Cli_Commands_DatabasePepper_RotateDatabasePepper_Returns = Promise<void>;

export type Cli_Commands_DatabasePepper_RotateDatabasePepper_Opened = Shared_OpenedDatabaseMode & {};

export type Cli_Commands_DatabasePepper_RotateDatabasePepper_Remote = Shared_DatabaseRemote & {};

export type Cli_Commands_DatabasePepper_RotateDatabasePepper_StoredCliAccess = Shared_CliAccessToken | undefined;

export type Cli_Commands_DatabasePepper_RotateDatabasePepper_AdminAnswer_AdminName = unknown;

export type Cli_Commands_DatabasePepper_RotateDatabasePepper_AdminAnswer = {
  adminName: Cli_Commands_DatabasePepper_RotateDatabasePepper_AdminAnswer_AdminName;
};

export type Cli_Commands_DatabasePepper_RotateDatabasePepper_Admin_Id = string;

export type Cli_Commands_DatabasePepper_RotateDatabasePepper_Admin_Name = string;

export type Cli_Commands_DatabasePepper_RotateDatabasePepper_Admin_Key = string;

export type Cli_Commands_DatabasePepper_RotateDatabasePepper_Admin = {
  id: Cli_Commands_DatabasePepper_RotateDatabasePepper_Admin_Id;
  name: Cli_Commands_DatabasePepper_RotateDatabasePepper_Admin_Name;
  key: Cli_Commands_DatabasePepper_RotateDatabasePepper_Admin_Key;
};

export type Cli_Commands_DatabasePepper_RotateDatabasePepper_CliToken_Id = string;

export type Cli_Commands_DatabasePepper_RotateDatabasePepper_CliToken_Name = string;

export type Cli_Commands_DatabasePepper_RotateDatabasePepper_CliToken_Key = string;

export type Cli_Commands_DatabasePepper_RotateDatabasePepper_CliToken = {
  id: Cli_Commands_DatabasePepper_RotateDatabasePepper_CliToken_Id;
  name: Cli_Commands_DatabasePepper_RotateDatabasePepper_CliToken_Name;
  key: Cli_Commands_DatabasePepper_RotateDatabasePepper_CliToken_Key;
};

export type Cli_Commands_DatabasePepper_RotateDatabasePepper_OperationId = string;

export type Cli_Commands_DatabasePepper_RotateDatabasePepper_Pepper = string;

export type Cli_Commands_DatabasePepper_RotateDatabasePepper_OldPepper = string | undefined;

export type Cli_Commands_DatabasePepper_RotateDatabasePepper_Now = string;

export type Cli_Commands_DatabasePepper_RotateDatabasePepper_BackupPath = string;

export type Cli_Commands_DatabasePepper_RotateDatabasePepper_BatchError = unknown;

export type Cli_Commands_DatabasePepper_RotateDatabasePepper_Committed = boolean;

export type Cli_Commands_DatabasePepper_RotateDatabasePepper_Results = Shared_CloudflareD1Result[] & {};

export type Cli_Commands_DatabasePepper_RotateDatabasePepper_Fenced = Shared_FencedRead | undefined;

export type Cli_Commands_DatabasePepper_RotateDatabasePepper_StoredCheck = Shared_CloudflareD1Result_Row | undefined;

export type Cli_Commands_DatabasePepper_RotateDatabasePepper_Uploaded = boolean;

export type Cli_Commands_DatabasePepper_RotateDatabasePepper_Checked = boolean;
