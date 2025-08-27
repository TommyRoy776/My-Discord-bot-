if (name === 'time') {
      const timezone = data.options?.[0]?.value || "Etc/UTC";
      const timeApi = 'https://worldtimeapi.org/api/'
      let lastCache = timeCache[timezone];
      let now = Date.now();

      // Helper to fetch with retries
      async function fetchWithRetry(url, retries = 3) {
        for (let i = 0; i < retries; i++) {
          try {
            const r = await fetch(url);
            if (r.ok) return await r.json();
          } catch (e) {
            // Ignore and retry
          }
        }
        return Promise.reject({
          type: InteractionResponseType.CHANNEL_MESSAGE_WITH_SOURCE, // Channel message with source
          data: { content: `⚠️ Invalid timezone. Try e.g. Europe/London` }
        });
      }

      try {
        let result = await fetchWithRetry(`${timeApi}timezone/${timezone}`);
        if (result) {
          // Cache result
          timeCache[timezone] = { result, timestamp: now };
        } else if (lastCache && now - lastCache.timestamp < CACHE_TTL) {
          // Use cached value if recent
          result = lastCache.data;
        }

        if (!result) {
          return res.json({
            type: InteractionResponseType.CHANNEL_MESSAGE_WITH_SOURCE,
            data: { content: "❌ Failed to fetch time." }
          });
        }


        const datetime = new Date(result.datetime);
        return res.json({
          type: InteractionResponseType.CHANNEL_MESSAGE_WITH_SOURCE,
          data: {
            content: `🕒 Current time in **${timezone}** is \`${datetime.toLocaleString()}\``
          }
        });
      } catch (e) {
        console.error(`error: ${e.message}`);
        console.log(e.message)
        return res.json({
          type: InteractionResponseType.CHANNEL_MESSAGE_WITH_SOURCE,
          data: { content: `❌ Failed to fetch time. ${e.message.data}` }
        })
      }
    }
