import { useQuery } from "@tanstack/react-query"
import * as usersApi from "../api/usersApi"

export const userKeys = {
  channel: (username: string) => ["channelProfile", username] as const,
}

export function useChannelProfile(username: string | undefined) {
  return useQuery({
    queryKey: userKeys.channel(username ?? ""),
    queryFn: () => usersApi.getChannelProfile(username as string),
    enabled: !!username,
  })
}
