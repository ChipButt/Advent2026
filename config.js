// Public client configuration. Never use secret/service-role keys.
// Only approved live origins can access production. Workshop builds inject their own config.
if (["advent2026.chipinworks.co.uk","chipin-elflympics.pages.dev"].includes(location.hostname)) {
// Elflympics 2026: dedicated Chip In Supabase project public connection.
// This is a PUBLIC publishable key only. Never put service_role or secret keys here.
window.ELFLYMPICS_CONFIG = Object.freeze({
  expandedFeatures:true,
  supabaseUrl:"https://jdijlpxqxiuanyyfflkh.supabase.co",
  publishableKey:"sb_publishable_5-yqZzWPHnuoZVPh0IW6LA_Wsa9Fvqv"
});

} else {
  window.ELFLYMPICS_CONFIG = Object.freeze({environment:"staging",supabaseUrl:"",publishableKey:""});
}
