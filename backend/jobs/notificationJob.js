const cron = require("node-cron");
const { processPending } = require("../services/notificationService");

let running = false;

module.exports = function startNotificationJob() {
  cron.schedule("* * * * *", async () => {
    if (running) return; // don't overlap a slow run
    running = true;
    try {
      const count = await processPending();
      if (count) console.log(`${count} notification(s) sent`);
    } catch (err) {
      console.log("NOTIFICATION JOB ERROR:", err.message);
    } finally {
      running = false;
    }
  });
};