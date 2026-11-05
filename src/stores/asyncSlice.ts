export interface AsyncState {
  isLoading: boolean
  error: string | null
}

export interface AsyncSlice extends AsyncState {
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
}

export const createAsyncSlice = (): AsyncSlice => ({
  isLoading: false,
  error: null,
  setLoading: (loading) => ({ isLoading: loading }),
  setError: (error) => ({ error }),
})
