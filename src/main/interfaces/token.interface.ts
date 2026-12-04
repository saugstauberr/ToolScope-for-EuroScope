export interface UserToken {
  access_token: string
  token_type: string
  expires_in: number
  refresh_token: string
}

export interface StoredToken extends UserToken {
  created_at: number
  expires_at: number
}
