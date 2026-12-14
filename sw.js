
var CACHE_NAME = "agent096-poc04-v1";

var APP_FILES = [
  "./",
  "./index.html",
  "./manifest.json"
];

self.addEventListener("install", function(event) {

  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(function(cache) {
        return cache.addAll(APP_FILES);
      })
      .then(function() {
        return self.skipWaiting();
      })
  );

});

self.addEventListener("activate", function(event) {

  event.waitUntil(
    caches.keys()
      .then(function(keys) {

        return Promise.all(
          keys.map(function(key) {

            if (
              key.indexOf("agent096-poc04-") === 0 &&
              key !== CACHE_NAME
            ) {
              return caches.delete(key);
            }

          })
        );

      })
      .then(function() {
        return self.clients.claim();
      })
  );

});

self.addEventListener("fetch", function(event) {

  var request = event.request;
  var url = new URL(request.url);

  if (request.method !== "GET") {
    return;
  }

  if (url.origin !== self.location.origin) {
    return;
  }

  if (url.pathname.indexOf("/p96-poc04/") !== 0) {
    return;
  }

  if (request.mode === "navigate") {

    event.respondWith(

      fetch(request)
        .then(function(response) {

          if (!response.ok) {
            throw new Error("NETWORK ERROR");
          }

          return response;

        })
        .catch(function() {
          return caches.match("./index.html");
        })

    );

    return;
  }

  event.respondWith(

    caches.match(request)
      .then(function(cached) {

        if (cached) {
          return cached;
        }

        return fetch(request);

      })

  );

});
