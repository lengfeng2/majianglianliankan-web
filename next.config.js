/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  webpack: (config) => {
    config.externals = config.externals || [];
    config.externals.push({
      'phaser3spectorjs': 'commonjs phaser3spectorjs',
    });
    
    config.module.rules.push({
      test: /\.js$/,
      include: /node_modules\/phaser/,
      use: {
        loader: 'babel-loader',
        options: {
          presets: ['@babel/preset-env'],
        },
      },
    });
    
    return config;
  },
}

module.exports = nextConfig
