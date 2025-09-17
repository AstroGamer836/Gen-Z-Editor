export enum EditorMode {
  Photo = 'photo',
  Video = 'video',
}

export interface EditImageResult {
  imageBase64: string;
  text: string;
}
