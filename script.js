function toggleOtherFullers() {
  const section = document.getElementById("other-fullers");
  const btn = document.querySelector("#other-fullers-btn button");
  
  if (section.style.display === "flex") {
    section.style.display = "none";
    btn.textContent = "Other Fullers ↓";
  } else {
    section.style.display = "flex";
    btn.textContent = "Other Fullers ↑";
  }
}

const tracks = document.querySelectorAll('.carrusel-track');

tracks.forEach(track => {
  const imgs = Array.from(track.children);
  
  imgs.sort(() => Math.random() - 0.5);
  track.innerHTML = '';
  imgs.forEach(img => track.appendChild(img));
  imgs.forEach(img => {
    const clone = img.cloneNode(true);
    track.appendChild(clone);
  });

  track.style.animation = 'none';

  let position = 0;
  let totalWidth = 0;

  setTimeout(() => {
    totalWidth = track.scrollWidth / 2;

    setInterval(() => {
      position -= 1;
      if (Math.abs(position) >= totalWidth) {
        position = 0;
      }
      track.style.transform = `translateX(${position}px)`;
    }, 16);
  }, 500);
});

function actualizarContador() {
  const inicio = new Date('2023-10-31T17:30:00');
  const ahora = new Date();
  const diff = ahora - inicio;

  const dias = Math.floor(diff / (1000 * 60 * 60 * 24));
  const horas = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutos = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const segundos = Math.floor((diff % (1000 * 60)) / 1000);

  document.getElementById('contador').textContent = 
    `${dias} días · ${horas} horas · ${minutos} minutos · ${segundos} segundos`;
}

setInterval(actualizarContador, 1000);
actualizarContador();

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
    }
  });
}, { threshold: 0.2 });

document.querySelectorAll('.tarjeta').forEach(tarjeta => {
  observer.observe(tarjeta);
});

const observerPerfil = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
    }
  });
}, { threshold: 0.2 });

document.querySelectorAll('.perfil-img-container').forEach(img => {
  observerPerfil.observe(img);
});

let visualizadoresIniciados = {};

function toggleMusic(perfil) {
  const audio = document.getElementById('audio-' + perfil);
  const btn = document.querySelector(`[onclick="toggleMusic('${perfil}')"]`);
  
  if (audio.paused) {
    audio.play();
    btn.textContent = '⏸';
    
    if (!visualizadoresIniciados[perfil]) {
      const colores = {
        'pistol': 'rgb(0, 166, 255)',
        'licenciado': 'rgb(255, 0, 0)',
        'tombow': 'rgb(2, 255, 137)'
      };
      iniciarVisualizador('audio-' + perfil, 'visualizer-' + perfil, colores[perfil]);
      visualizadoresIniciados[perfil] = true;
    }
  } else {
    audio.pause();
    btn.textContent = '▶';
  }
}

function hablarFullerz() {
  const audio = document.getElementById('audio-fullerz');
  const btn = document.getElementById('btn-voz');
  
  if (audio.paused) {
    audio.play();
    btn.textContent = '🔊 Pausar';
  } else {
    audio.pause();
    btn.textContent = '🔊 Escuchar';
  }
}

function iniciarVisualizador(audioId, canvasId, color) {
  const audio = document.getElementById(audioId);
  const canvas = document.getElementById(canvasId);
  canvas.width = canvas.closest('.perfil-info').offsetWidth;
  const ctx = canvas.getContext('2d');
  
  const audioCtx = new AudioContext();
  const analyser = audioCtx.createAnalyser();
  const source = audioCtx.createMediaElementSource(audio);
  
  source.connect(analyser);
  analyser.connect(audioCtx.destination);
  
  analyser.fftSize = 256;
  const bufferLength = analyser.frequencyBinCount;
  const dataArray = new Uint8Array(bufferLength);
  
  function dibujar() {
    requestAnimationFrame(dibujar);
    analyser.getByteFrequencyData(dataArray);
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    const barWidth = canvas.width / bufferLength;
    
    dataArray.forEach((value, i) => {
      const barHeight = (value / 255) * canvas.height;
      ctx.fillStyle = color;
      ctx.fillRect(i * barWidth, canvas.height - barHeight, barWidth - 2, barHeight);
    });
  }
  
  dibujar();
}