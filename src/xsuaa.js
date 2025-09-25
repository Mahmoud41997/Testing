const passport = require('passport');
const xssec = require('@sap/xssec');
const xsenv = require('@sap/xsenv');

// Load XSUAA credentials from environment (VCAP_SERVICES)
const services = xsenv.getServices({ uaa: { label: 'xsuaa' } });

// Set up the XSSEC strategy for Passport
passport.use('JWT', new xssec.JWTStrategy(services.uaa));

// Export for use in Express
module.exports = passport;