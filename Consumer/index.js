import { Kafka } from "kafkajs";

const kafka = new Kafka({
  clientId: "consumer",
  brokers: ["kafka:9092"],
});

const consumer = kafka.consumer({ groupId: "log-group" });

async function run() {
  await consumer.connect();
  await consumer.subscribe({ topic: "users", fromBeginning: true });

  await consumer.run({
    eachMessage: async ({ message }) => {
      console.log("EVENT:", message.value.toString());
    },
  });
}

run();