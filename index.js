const express = require("express");
const cors = require("cors");
const app = express();
const port = process.env.PORT || 3000;
const { MongoClient, ServerApiVersion } = require("mongodb");

require("dotenv").config();

// middleware
app.use(cors());
app.use(express.json());

const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASSWORD}@cluster0.tdfrnmj.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    await client.connect();

    const database = client.db("gardeners");
    const userCollection = database.collection("gardener");
    const tipsCollection = database.collection("tips");
    const { ObjectId } = require("mongodb");

    app.get("/gardeners", async (req, res) => {
      const cursor = userCollection.find();
      const result = await userCollection
        .find({ status: "active" })
        .limit(6)
        .toArray();
      res.send(result);
    });

    app.get("/gardening-tips", async (req, res) => {
      const cursor = userCollection.find();
      const result = await tipsCollection.find().limit(6).toArray();
      res.send(result);
    });

    const tipCollection = client.db("gardeners").collection("tipFormData");

    app.post("/submit-tip", async (req, res) => {
      const newUser = req.body;
      console.log("data in server", newUser);
      const result = await tipCollection.insertOne(newUser);
      res.send(result);
    });

    // browse tips and my tips
    app.get("/submit-tip", async (req, res) => {
      const cursor = tipCollection.find();
      const result = await cursor.toArray();
      res.send(result);
    });

    app.get("/submit-tip/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await tipCollection.findOne(query);
      res.send(result);
    });

    const profileCollection = client.db("gardeners").collection("profile");

    app.get("/profile", async (req, res) => {
      const cursor = profileCollection.find();
      const result = await cursor.toArray();
      res.send(result);
    });

    app.put("/update-tip-details/:id", async (req, res) => {
      const id = req.params.id;
      const updatedData = req.body;

      const filter = { _id: new ObjectId(id) };
      const updateDoc = {
        $set: {
          name: updatedData.name,
          email: updatedData.email,
          title: updatedData.title,
          plantType: updatedData.plantType,
          difficulty: updatedData.difficulty,
          photo: updatedData.photo,
          category: updatedData.category,
          availability: updatedData.availability,
          description: updatedData.description,
        },
      };

      const result = await tipCollection.updateOne(filter, updateDoc);
      res.send(result);
    });

    app.delete("/my-tips/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await tipCollection.deleteOne(query);
      res.send(result);
    });

    app.get("/update-tip-details/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await tipCollection.findOne(query);
      res.send(result);
    });

    // Send a ping to confirm a successful connection
    await client.db("admin").command({ ping: 1 });
    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!"
    );
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}
run().catch(console.dir);

app.get("/", (req, res) => {
  res.send("Hello World!");
});

app.listen(port, () => {
  console.log(`A Gardening Community server is running on port ${port}`);
});
