import type prompts from 'prompts';

/**
 * CLI - Menu - Database - Access Menu.
 *
 * @since UNRELEASED
 */
export type Cli_Menu_Database_AccessMenu_ConfigPath = string;

export type Cli_Menu_Database_AccessMenu_Returns = Promise<void>;

export type Cli_Menu_Database_AccessMenu_InMenu = boolean;

export type Cli_Menu_Database_AccessMenu_ActionResponse = prompts.Answers<string>;

export type Cli_Menu_Database_AccessMenu_Action = string | undefined;

export type Cli_Menu_Database_AccessMenu_NameResponse = prompts.Answers<string>;

export type Cli_Menu_Database_AccessMenu_Name = string | undefined;

export type Cli_Menu_Database_AccessMenu_Storage = 'config' | 'database';

export type Cli_Menu_Database_AccessMenu_RoleResponse = prompts.Answers<string>;

export type Cli_Menu_Database_AccessMenu_Role = string | undefined;

export type Cli_Menu_Database_AccessMenu_AddedUser_Username = string;

export type Cli_Menu_Database_AccessMenu_AddedUser_AccessKey = string;

export type Cli_Menu_Database_AccessMenu_AddedUser = {
  username: Cli_Menu_Database_AccessMenu_AddedUser_Username;
  access_key: Cli_Menu_Database_AccessMenu_AddedUser_AccessKey;
};

export type Cli_Menu_Database_AccessMenu_RotatedUser_Username = string;

export type Cli_Menu_Database_AccessMenu_RotatedUser_AccessKey = string;

export type Cli_Menu_Database_AccessMenu_RotatedUser = {
  username: Cli_Menu_Database_AccessMenu_RotatedUser_Username;
  access_key: Cli_Menu_Database_AccessMenu_RotatedUser_AccessKey;
};

/**
 * CLI - Menu - Database - Choose Link Storage.
 *
 * @since UNRELEASED
 */
export type Cli_Menu_Database_ChooseLinkStorage_Current = 'config' | 'database';

export type Cli_Menu_Database_ChooseLinkStorage_Returns = Promise<'config' | 'database' | undefined>;

export type Cli_Menu_Database_ChooseLinkStorage_Response = prompts.Answers<string>;

/**
 * CLI - Menu - Database - Database Menu.
 *
 * @since UNRELEASED
 */
export type Cli_Menu_Database_DatabaseMenu_ConfigPath = string;

export type Cli_Menu_Database_DatabaseMenu_Returns = Promise<void>;

export type Cli_Menu_Database_DatabaseMenu_Storage = 'config' | 'database';

export type Cli_Menu_Database_DatabaseMenu_Choices_Item_Title = string;

export type Cli_Menu_Database_DatabaseMenu_Choices_Item_Value = string;

export type Cli_Menu_Database_DatabaseMenu_Choices_Item = {
  title: Cli_Menu_Database_DatabaseMenu_Choices_Item_Title;
  value: Cli_Menu_Database_DatabaseMenu_Choices_Item_Value;
};

export type Cli_Menu_Database_DatabaseMenu_Choices = Cli_Menu_Database_DatabaseMenu_Choices_Item[];

export type Cli_Menu_Database_DatabaseMenu_InMenu = boolean;

export type Cli_Menu_Database_DatabaseMenu_ActionResponse = prompts.Answers<string>;

export type Cli_Menu_Database_DatabaseMenu_Action = string | undefined;

export type Cli_Menu_Database_DatabaseMenu_AtResponse = prompts.Answers<string>;

export type Cli_Menu_Database_DatabaseMenu_At = string | undefined;

/**
 * CLI - Menu - Database - Read Link Storage.
 *
 * @since UNRELEASED
 */
export type Cli_Menu_Database_ReadLinkStorage_ConfigPath = string;

export type Cli_Menu_Database_ReadLinkStorage_Returns = 'config' | 'database';

/**
 * CLI - Menu - Database - Run Menu Action.
 *
 * @since UNRELEASED
 */
export type Cli_Menu_Database_RunMenuAction_Action = () => Promise<void>;

export type Cli_Menu_Database_RunMenuAction_Returns = Promise<void>;

export type Cli_Menu_Database_RunMenuAction_ErrorMessage = string;

/**
 * CLI - Menu - Database - Switch Link Storage.
 *
 * @since UNRELEASED
 */
export type Cli_Menu_Database_SwitchLinkStorage_ConfigPath = string;

export type Cli_Menu_Database_SwitchLinkStorage_From = 'config' | 'database';

export type Cli_Menu_Database_SwitchLinkStorage_To = 'config' | 'database';

export type Cli_Menu_Database_SwitchLinkStorage_Returns = Promise<void>;
