const path = require('path');
console.log('OOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOO')

module.exports = {
  mode : 'development',
  entry : './src/renderer.tsx',
  output : {
    path : path.resolve(__dirname, 'dist'),
    filename : 'main.js',
    publicPath : '/',
  },
  resolve : {
    extensions : ['.tsx', '.ts', '.js'],
    alias : {
      Globals : path.resolve(__dirname, 'src/Globals/'),
      Assets : path.resolve(__dirname, 'src/Assets/'),
      Images : path.resolve(__dirname, 'src/Images/'),
      Pages : path.resolve(__dirname, 'src/Pages/'),
      Plugins : path.resolve(__dirname, 'src/Plugins/'),
      Styles : path.resolve(__dirname, 'src/Styles/'),
      Utils : path.resolve(__dirname, 'src/Utils/'),
      '@' : path.resolve(__dirname, 'src/@/'),
        config : path.resolve(__dirname, 'src/config/'),
    },
    fallback : {
      path : require.resolve('path-browserify'),
    },
  },
  module : {
    rules :
          [
            {
              test : /\.tsx?$/,
              loader : 'ts-loader',
              exclude : /node_modules/,
            },
            {
              test : /\.css$/,
              use : ['style-loader', 'css-loader'],
            },
            {
              test : /\.(png|jpg|gif|svg)$/,
              use :
                  [
                    {
                      loader : 'file-loader',
                      options : {},
                    },
                  ],
            },
            {
              test : /\.(woff|woff2|eot|ttf|otf)$/,
              use :
                  [
                    {
                      loader : 'file-loader',
                      options : {
                        name : 'fonts/[name].[ext]',
                      },
                    },
                  ],
            },
          ],
  },
  devServer : {
    static : {
      directory : path.join(__dirname, 'public'),
    },
    historyApiFallback : true,
    port : 8080,
  },
};
