(function () {
  'use strict';

  const candidateBasePaths = [
    'assets/',
    './assets/',
    '/assets/',
    '../assets/',
    '../../assets/',
    'Assets/',
    './Assets/',
    '/Assets/',
    '../Assets/',
    '../../Assets/'
  ];

  function isSupportedAssetElement(element) {
    return element instanceof HTMLImageElement || element instanceof HTMLSourceElement;
  }

  function getAssetFileName(value) {
    if (!value) return null;
    const cleanValue = String(value).split('?')[0].trim();
    if (/^(https?:|data:|blob:|#)/i.test(cleanValue)) return null;

    const marker = cleanValue.lastIndexOf('assets/');
    if (marker === -1) return null;

    return cleanValue.slice(marker + 'assets/'.length);
  }

  function buildCandidates(fileName) {
    if (!fileName) return [];
    const candidates = candidateBasePaths.map((basePath) => `${basePath}${fileName}`);

    const hasExtension = /\.[a-z0-9]+$/i.test(fileName);
    if (hasExtension) {
      const extension = fileName.slice(fileName.lastIndexOf('.'));
      const nameWithoutExtension = fileName.slice(0, fileName.lastIndexOf('.'));

      const alternates = [
        extension.toLowerCase(),
        extension.toUpperCase()
      ];

      if (extension.toLowerCase() === '.jpeg') alternates.push('.jpg', '.JPG');
      if (extension.toLowerCase() === '.jpg') alternates.push('.jpeg', '.JPEG');
      if (extension.toLowerCase() === '.png') alternates.push('.PNG');
      if (extension.toLowerCase() === '.svg') alternates.push('.SVG');
      if (extension.toLowerCase() === '.mp4') alternates.push('.MP4');
      if (extension.toLowerCase() === '.mp3') alternates.push('.MP3');

      const uniqueAlternates = Array.from(new Set(alternates));
      uniqueAlternates.forEach((altExtension) => {
        const altName = `${nameWithoutExtension}${altExtension}`;
        candidateBasePaths.forEach((basePath) => {
          candidates.push(`${basePath}${altName}`);
        });
      });
    }

    return Array.from(new Set(candidates));
  }

  function getCurrentValue(element) {
    if (element instanceof HTMLImageElement) return element.getAttribute('src') || '';
    if (element instanceof HTMLSourceElement) return element.getAttribute('src') || '';
    return '';
  }

  function setCurrentValue(element, value) {
    if (element instanceof HTMLImageElement) {
      element.setAttribute('src', value);
      return;
    }

    if (element instanceof HTMLSourceElement) {
      element.setAttribute('src', value);
      const parentMedia = element.closest('audio, video');
      if (parentMedia && typeof parentMedia.load === 'function') {
        parentMedia.load();
      }
    }
  }

  function getTriedValues(element) {
    try {
      const raw = element.getAttribute('data-asset-tried') || '[]';
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (_error) {
      return [];
    }
  }

  function setTriedValues(element, values) {
    element.setAttribute('data-asset-tried', JSON.stringify(values));
  }

  function tryFallback(element) {
    const currentValue = getCurrentValue(element);
    const fileName = getAssetFileName(currentValue);
    if (!fileName) return;

    const tried = getTriedValues(element);
    if (!tried.includes(currentValue)) tried.push(currentValue);

    const nextCandidate = buildCandidates(fileName).find((candidate) => !tried.includes(candidate));
    if (!nextCandidate) {
      setTriedValues(element, tried);
      return;
    }

    tried.push(nextCandidate);
    setTriedValues(element, tried);
    setCurrentValue(element, nextCandidate);
  }

  function runInitialScan() {
    const mediaElements = document.querySelectorAll('img[src], source[src]');
    mediaElements.forEach((element) => {
      const currentValue = getCurrentValue(element);
      const fileName = getAssetFileName(currentValue);
      if (!fileName) return;

      if (element instanceof HTMLImageElement) {
        if (element.complete && element.naturalWidth === 0) {
          tryFallback(element);
        }
        return;
      }

      const parentMedia = element.closest('audio, video');
      if (parentMedia && parentMedia.networkState === 3) {
        tryFallback(element);
      }
    });
  }

  document.addEventListener('error', function (event) {
    const target = event.target;
    if (!isSupportedAssetElement(target)) return;
    tryFallback(target);
  }, true);

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', runInitialScan);
  } else {
    runInitialScan();
  }
})();
