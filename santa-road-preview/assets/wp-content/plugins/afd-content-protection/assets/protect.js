/**
 * AFD Content Protection 1.0.1
 * Front-end only: no right-click or drag on images, videos, and
 * background-image elements; hide the video download control.
 * Does not change the layout, block text selection, or intercept clicks,
 * form submits, or the mobile menu.
 */
(function () {
	'use strict';

	function inBuilder() {
		var body = document.body;
		if (body && body.classList && body.classList.contains('fl-builder-edit')) {
			return true;
		}
		if (typeof window.FLBuilder !== 'undefined') {
			return true;
		}
		return false;
	}

	if (inBuilder()) {
		return;
	}

	function closestMedia(el) {
		if (!el) {
			return null;
		}
		if (el.nodeType === 3) {
			el = el.parentElement;
		}
		if (!el || el.nodeType !== 1) {
			return null;
		}
		if (typeof el.closest === 'function') {
			var wrapped = el.closest('img, video, picture, canvas');
			if (wrapped) {
				return wrapped;
			}
		}
		return el;
	}

	function hasBackgroundImage(el) {
		if (!el || el.nodeType !== 1) {
			return false;
		}
		try {
			var bg = window.getComputedStyle(el).backgroundImage;
			return !!(bg && bg !== 'none' && bg.indexOf('url(') !== -1);
		} catch (e) {
			return false;
		}
	}

	function isProtected(target) {
		var el = closestMedia(target);
		if (!el) {
			return false;
		}
		var tag = el.tagName;
		if (tag === 'IMG' || tag === 'VIDEO' || tag === 'PICTURE' || tag === 'SOURCE' || tag === 'CANVAS') {
			return true;
		}
		return hasBackgroundImage(el);
	}

	document.addEventListener(
		'contextmenu',
		function (e) {
			if (isProtected(e.target)) {
				e.preventDefault();
			}
		},
		true
	);

	document.addEventListener(
		'dragstart',
		function (e) {
			if (isProtected(e.target)) {
				e.preventDefault();
			}
		},
		true
	);

	function applyVideo(video) {
		if (!video || video.nodeType !== 1) {
			return;
		}
		video.setAttribute('controlsList', 'nodownload');
		video.setAttribute('controlslist', 'nodownload');
		video.setAttribute('disablePictureInPicture', '');
		video.setAttribute('draggable', 'false');
		try {
			video.controlsList = 'nodownload';
		} catch (e) {}
		try {
			video.disablePictureInPicture = true;
		} catch (e2) {}
		video.draggable = false;
	}

	function applyImage(img) {
		if (!img || img.nodeType !== 1) {
			return;
		}
		img.setAttribute('draggable', 'false');
		img.draggable = false;
	}

	function protectTree(root) {
		if (!root || root.nodeType !== 1) {
			return;
		}
		if (root.tagName === 'VIDEO') {
			applyVideo(root);
		} else if (root.tagName === 'IMG') {
			applyImage(root);
		}
		if (!root.querySelectorAll) {
			return;
		}
		var videos = root.querySelectorAll('video');
		for (var i = 0; i < videos.length; i++) {
			applyVideo(videos[i]);
		}
		var images = root.querySelectorAll('img');
		for (var j = 0; j < images.length; j++) {
			applyImage(images[j]);
		}
	}

	function start() {
		protectTree(document.documentElement);
		if (typeof MutationObserver !== 'function') {
			return;
		}
		var observer = new MutationObserver(function (mutations) {
			for (var i = 0; i < mutations.length; i++) {
				var nodes = mutations[i].addedNodes;
				for (var j = 0; j < nodes.length; j++) {
					if (nodes[j].nodeType === 1) {
						protectTree(nodes[j]);
					}
				}
			}
		});
		observer.observe(document.documentElement, { childList: true, subtree: true });
	}

	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', start);
	} else {
		start();
	}
})();
