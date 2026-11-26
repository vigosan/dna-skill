const PROFILE_PATH = /^(developer-dna\.json|README\.md|\.dna\/generated\.json|dna-skills\/.+)$/;

export function isProfilePath(path: string) {
  return PROFILE_PATH.test(path);
}
