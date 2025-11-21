import { useState, useEffect } from 'react';

function useTheme() {
  // 1. Intentamos leer la preferencia guardada, si no existe, usamos 'light'
  const saved = localStorage.getItem('theme') || 'light';
  const [theme, setTheme] = useState(saved);

  useEffect(() => {
    const root = document.documentElement; // Esto selecciona la etiqueta <html>

    // 2. Reseteamos las clases para evitar conflictos
    root.className = ''; 

    // 3. Aplicamos la clase correspondiente según el estado
    if (theme === 'dark') {
        root.classList.add('dark-mode');
    } else if (theme === 'high-contrast') {
        root.classList.add('high-contrast-mode');
    }

    // 4. Guardamos la elección en el navegador
    localStorage.setItem('theme', theme);
  }, [theme]);

  return [theme, setTheme];
}

export default useTheme;