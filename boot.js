import('./script.js?v=daylight-2').catch(error=>{
 document.getElementById('overlay').classList.remove('ready');
 document.getElementById('overlayTitle').textContent='GRAPHICS UNAVAILABLE';
 document.getElementById('overlayText').textContent='WebGL 2 required. Enable hardware acceleration or try another browser.';
 document.getElementById('overlayButton').textContent='RELOAD REQUIRED';
 document.getElementById('statusReadout').textContent='UNAVAILABLE';
 document.getElementById('statusBox').textContent='Flight unavailable.';
 for(const button of document.querySelectorAll('button'))button.disabled=true;
 document.getElementById('qualitySelect').disabled=true;
 console.error('Drone initialization failed:',error);
});
