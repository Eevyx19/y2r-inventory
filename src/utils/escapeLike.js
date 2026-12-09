// Karakter % dan _ di LIKE adalah wildcard, jadi di-escape agar dicari sebagai teks biasa.
const escapeLike = (value) => value.replace(/[\\%_]/g, '\\$&')

module.exports = escapeLike
