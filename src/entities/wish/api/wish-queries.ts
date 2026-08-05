"use client";

import { useQuery } from "@tanstack/react-query";

import { getWishesByFolder, getWishFolders } from "./wish-api";

export const wishKeys = {
  all: ["wishes"] as const,
  folders: () => [...wishKeys.all, "folders"] as const,
  folder: (folderName: string) => [...wishKeys.folders(), folderName] as const,
};

export function useWishFolders(enabled = true) {
  return useQuery({
    queryKey: wishKeys.folders(),
    queryFn: getWishFolders,
    enabled,
  });
}

export function useWishesByFolder(folderName: string, enabled = true) {
  return useQuery({
    queryKey: wishKeys.folder(folderName),
    queryFn: () => getWishesByFolder(folderName),
    enabled: enabled && folderName.length > 0,
  });
}
