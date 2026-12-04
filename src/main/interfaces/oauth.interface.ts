export interface OAuthToken {
  code_verifier: string
  code_challenge: string
  client_state: string
}
