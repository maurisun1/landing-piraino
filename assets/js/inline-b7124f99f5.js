// ===== Form a 2 step (stile valorecasa.it) =====

    function setIntent(el){
      document.querySelectorAll('.intent-card').forEach(c => c.classList.remove('on'));
      el.classList.add('on');
      var i = document.getElementById('intentoVal');
      if (i) i.value = el.getAttribute('data-v');
    }

    function onMqChange(val){
      document.getElementById('mqShow').textContent = val + ' mq';
      document.getElementById('mqV').textContent = val + ' mq';
      document.getElementById('mqVal').value = val + ' mq';
    }

    function setTipo(el){
      document.querySelectorAll('.tcard').forEach(function(c){ c.classList.remove('on'); });
      el.classList.add('on');
      document.getElementById('tipologiaVal').value = el.dataset.v;
    }

    function nextFormStep(){
      var zona = document.getElementById('zona');
      if (!zona.value) {
        zona.style.borderColor = 'var(--red)';
        zona.focus();
        return;
      }
      zona.style.borderColor = '';
      document.getElementById('formStep1').classList.remove('active');
      document.getElementById('formStep2').classList.add('active');
      document.getElementById('fp1').classList.remove('active');
      document.getElementById('fp2').classList.add('active');
      document.getElementById('fpl').classList.add('active');
    }

    function prevFormStep(){
      document.getElementById('formStep2').classList.remove('active');
      document.getElementById('formStep1').classList.add('active');
      document.getElementById('fp2').classList.remove('active');
      document.getElementById('fp1').classList.add('active');
      document.getElementById('fpl').classList.remove('active');
    }
