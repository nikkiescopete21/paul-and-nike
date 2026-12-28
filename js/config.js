/* ------------------------------------------------------------------
   RSVP CONNECTION
   Replies go to the "Paul and Nike RSVP" Google Sheet through this
   web app address (an Apps Script on that Sheet).

   If it is ever emptied, or a reply cannot be saved, the site says so
   and gives the guest a message to copy and send in Messenger.
------------------------------------------------------------------- */
window.RSVP_CONFIG = {
  endpoint: 'https://script.google.com/macros/s/AKfycbx1LVuBRJMnPqJpq4O4Vt3snee-hAyMVc9B2-X0WSTb30yJsuEI4g3h9X4A3T-3lfkT/exec'
};

/* ------------------------------------------------------------------
   SONGS ON THE RECORD PLAYER
   They play in this order, then start again from the first one.
   To add a song, put the MP3 in assets/audio and copy one line below.
------------------------------------------------------------------- */
window.SONGS = [
  { title: 'You To Me Are Everything', artist: 'Kyla and Jay-R', file: 'assets/audio/you-to-me-are-everything.mp3' },
  { title: 'Habangbuhay', artist: 'Yeng Constantino', file: 'assets/audio/habangbuhay.mp3' }
];
