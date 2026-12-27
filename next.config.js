/** @type {import('next').NextConfig} */
module.exports = {
  async redirects() {
    return [{ source: '/assessment', destination: '/practice', permanent: true }]
  },
}
