(function(){
      const generateBtn = document.getElementById('generateBtn');
      const copyBtn = document.getElementById('copyBtn');
      const otpDisplay = document.getElementById('otpDisplay');
      const timerEl = document.getElementById('timer');
      const otpInput = document.getElementById('otpInput');
      const verifyBtn = document.getElementById('verifyBtn');
      const msg = document.getElementById('msg');
      const attemptsEl = document.getElementById('attempts');

      let currentOTP = null;
      let expiresAt = null;
      let timerInterval = null;
      let attemptsLeft = 3;

      function generateOTP(length = 6){
        // numeric OTP
        let otp = '';
        for(let i=0;i<length;i++) otp += Math.floor(Math.random()*10);
        return otp;
      }

      function startTimer(seconds){
        clearInterval(timerInterval);
        const end = Date.now() + seconds*1000;
        expiresAt = end;
        updateTimer();
        timerInterval = setInterval(updateTimer, 500);
      }

      function updateTimer(){
        if(!expiresAt){ timerEl.textContent = '--:--'; return }
        const diff = Math.max(0, Math.floor((expiresAt - Date.now())/1000));
        const mm = String(Math.floor(diff/60)).padStart(2,'0');
        const ss = String(diff % 60).padStart(2,'0');
        timerEl.textContent = `${mm}:${ss}`;
        if(diff <= 0){
          clearInterval(timerInterval);
          timerInterval = null;
          expireOTP();
        }
      }

      function expireOTP(){
        currentOTP = null;
        otpDisplay.textContent = 'EXPIRED';
        otpDisplay.style.opacity = '0.7';
        msg.textContent = 'OTP expired. Please generate a new one.';
        msg.className = 'message error';
      }

      function setOTP(otp){
        currentOTP = otp;
        otpDisplay.textContent = otp.replace(/.(?=.{0,})/g,function(m,i){return m}); // show fully
        otpDisplay.style.opacity = '1';
        msg.textContent = 'OTP generated — send it to the user (demo).';
        msg.className = 'message';
      }

      generateBtn.addEventListener('click', ()=>{
        const otp = generateOTP(6);
        setOTP(otp);
        attemptsLeft = 3;
        attemptsEl.textContent = attemptsLeft;
        otpInput.value = '';
        msg.textContent = 'An OTP has been created (client demo).';
        msg.className = 'message';
        // start 120s timer
        startTimer(120);
      });

      copyBtn.addEventListener('click', async ()=>{
        if(!currentOTP){
          msg.textContent = 'No OTP to copy.'; msg.className='message error'; return;
        }
        try{
          await navigator.clipboard.writeText(currentOTP);
          msg.textContent = 'OTP copied to clipboard.'; msg.className='message success';
        }catch(e){
          msg.textContent = 'Copy failed — select and copy manually.'; msg.className='message error';
        }
      });

      verifyBtn.addEventListener('click', ()=>{
        const val = (otpInput.value || '').trim();
        if(!currentOTP){ msg.textContent='No active OTP. Generate one.'; msg.className='message error'; return }
        if(!val || val.length!==6 || !/^[0-9]{6}$/.test(val)){
          msg.textContent='Enter a valid 6-digit OTP.'; msg.className='message error'; return
        }
        if(Date.now() > expiresAt){ expireOTP(); return }
        if(val === currentOTP){
          msg.textContent = 'OTP verified successfully!'; msg.className='message success';
          // Invalidate OTP after successful verification
          currentOTP = null;
          clearInterval(timerInterval);
          timerEl.textContent = '--:--';
          otpDisplay.textContent = 'VERIFIED';
        } else {
          attemptsLeft -= 1;
          attemptsEl.textContent = attemptsLeft;
          if(attemptsLeft <= 0){
            msg.textContent = 'Maximum attempts reached. OTP invalidated.'; msg.className='message error';
            currentOTP = null;
            otpDisplay.textContent = 'BLOCKED';
            clearInterval(timerInterval);
            timerEl.textContent = '--:--';
          } else {
            msg.textContent = `Incorrect OTP. ${attemptsLeft} attempt(s) left.`; msg.className='message error';
          }
        }
      });

      // allow pressing Enter to verify
      otpInput.addEventListener('keydown', (e)=>{
        if(e.key === 'Enter') verifyBtn.click();
      });

      // initialize UI
      timerEl.textContent = '--:--';
      attemptsEl.textContent = attemptsLeft;
    })();