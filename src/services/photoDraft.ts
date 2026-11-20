let draftPhoto: string | null = null;

export function setDraftPhoto(uri: string | null) {
  draftPhoto = uri;
}

export function getDraftPhoto(): string | null {
  return draftPhoto;
}
