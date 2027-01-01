// user settings saved in the browser
export const getSettings = () => ({
  guestId: localStorage.getItem('guestId') ?? '',
  model: localStorage.getItem('model') ?? '',
  apiKey: localStorage.getItem('apiKey') ?? '',
  systemPrompt: localStorage.getItem('systemPrompt') ?? '',
})

export type Settings = ReturnType<typeof getSettings>
