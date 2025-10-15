const slugifyLib = require('slugify');

function slugify(text) {
  return slugifyLib(text, {
    lower: true,
    strict: true,
    trim: true
  });
}

module.exports = slugify;