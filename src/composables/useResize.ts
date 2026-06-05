import { ref, onMounted, onUnmounted } from 'vue';

export function useResize(minWidth = 256) {
  const width = ref(minWidth);
  const isResizing = ref(false);
  let isResizingRef = false;

  function startResize() {
    isResizingRef = true;
    isResizing.value = true;
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
  }

  function onMouseMove(e: MouseEvent) {
    if (!isResizingRef) return;
    const mainContentWidth = document.querySelector('main')?.clientWidth || window.innerWidth;
    const maxWidth = mainContentWidth / 2;
    const newWidth = window.innerWidth - e.clientX;
    if (newWidth >= minWidth && newWidth <= maxWidth) width.value = newWidth;
    else if (newWidth < minWidth) width.value = minWidth;
    else if (newWidth > maxWidth) width.value = maxWidth;
  }

  function onMouseUp() {
    isResizingRef = false;
    isResizing.value = false;
    document.body.style.cursor = 'default';
    document.body.style.userSelect = 'auto';
  }

  onMounted(() => {
    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
  });

  onUnmounted(() => {
    document.removeEventListener('mousemove', onMouseMove);
    document.removeEventListener('mouseup', onMouseUp);
  });

  return { width, isResizing, startResize };
}
