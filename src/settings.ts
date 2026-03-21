export interface MdToTxtAndShareSettings {
	txtSaveLocation: string;
	insertFilenameHeader: boolean;
}

export const DEFAULT_SETTINGS: MdToTxtAndShareSettings = {
	txtSaveLocation: '',
	insertFilenameHeader: true
};
