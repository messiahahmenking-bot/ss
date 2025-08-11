// Server-side encryption model (recommended):
// 1) Use a KMS to generate and wrap a data key.
// 2) Use libsodium (crypto_aead_xchacha20poly1305_ietf) or AES-GCM to encrypt the plaintext using the data key.
// 3) Store the wrapped data key + ciphertext in the DB. To decrypt, unwrap data key with KMS, then decrypt.

const sodium = require('libsodium-wrappers')

exports.encrypt = async function(plaintext, perSecretPass = ''){
  await sodium.ready
  // For demo: derive a key from a server master key + perSecretPass using Argon2 or HKDF (pseudocode)
  // In production: ask KMS to generate data key and store wrapped key
  const key = sodium.randombytes_buf(sodium.crypto_aead_xchacha20poly1305_ietf_KEYBYTES)
  const nonce = sodium.randombytes_buf(sodium.crypto_aead_xchacha20poly1305_ietf_NPUBBYTES)
  const ciphertext = sodium.crypto_aead_xchacha20poly1305_ietf_encrypt(plaintext, null, null, nonce, key)
  // Wrap key with KMS -> store wrappedKey + nonce + ciphertext
  return JSON.stringify({ ciphertext: Buffer.from(ciphertext).toString('base64'), nonce: Buffer.from(nonce).toString('base64'), wrappedKey: 'kms-wrapped-key-placeholder' })
}

exports.decrypt = async function(blobStr, perSecretPass = ''){
  await sodium.ready
  const blob = JSON.parse(blobStr)
  // unwrap key with KMS -> obtain key
  const key = sodium.randombytes_buf(sodium.crypto_aead_xchacha20poly1305_ietf_KEYBYTES) // placeholder
  const ct = Buffer.from(blob.ciphertext,'base64')
  const nonce = Buffer.from(blob.nonce,'base64')
  const plain = sodium.crypto_aead_xchacha20poly1305_ietf_decrypt(null, ct, null, nonce, key)
  return Buffer.from(plain).toString()
}