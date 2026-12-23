import { useMutation, useQueryClient } from "@tanstack/react-query"
import * as subApi from "../api/subscriptionApi"

export function useToggleSubscription(channelUsername?: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (channelId: string) => subApi.toggleSubscription(channelId),
    onSuccess: () => {
      if (channelUsername) qc.invalidateQueries({ queryKey: ["channelProfile", channelUsername] })
      else qc.invalidateQueries({ queryKey: ["channelProfile"] })
    },
  })
}
