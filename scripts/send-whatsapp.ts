// const wbm = require("wbm");

if (process.env.PROVIDER !== "WhatsApp") {
  console.error("error: PROVIDER is not WhatsApp");
  process.exit(1);
}

if (!process.env.MY_PROVIDER_ACCOUNT) {
  console.error("error: MY_PROVIDER_ACCOUNT is not defined");
  process.exit(1);
}

console.warn(
  "warning: sending a WhatsApp message not implemented (wbm was unstable)"
);

// wbm
//   .start()
//   .then(async () => {
//     const phones = [process.env.MY_PROVIDER_ACCOUNT]; // send to myself
//     const message = `Good Day at ${new Date().toLocaleString()}`;
//     await wbm.send(phones, message);
//     await wbm.end();
//   })
//   .catch((err: object) => console.log(err));
