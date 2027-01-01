type Method = 'GET' | 'POST' | 'PATCH' | 'DELETE'

// all API calls go through here — always returns { success, message, ...data }
export const request = async (url: string, method: Method = 'GET', body?: object) => {
  try {
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: body && JSON.stringify(body),
    })
    return await res.json()
  } catch (error) {
    console.log('Something went wrong', error)
    return { success: false, message: 'Something went wrong. Please try again.' }
  }
}
