import mongoose from 'mongoose'

// keep one connection across hot reloads and serverless calls
const cached = globalThis as typeof globalThis & { dbPromise?: Promise<typeof mongoose> }

export const connectDb = async () => {
  if (mongoose.connection.readyState === 1) return

  if (!cached.dbPromise || mongoose.connection.readyState === 0) {
    cached.dbPromise = mongoose.connect(process.env.MONGO_URI!)
  }

  try {
    await cached.dbPromise
  } catch (e) {
    cached.dbPromise = undefined // try again on the next request
    console.log('Mongodb Connection Failed ❌', e)
    throw e
  }
}
