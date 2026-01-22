const fs = require("node:fs")
const express = require("express");
const path = require("node:path");
const { log } = require("node:console");

const app = express();
const USERS_FILE = path.resolve('users.json')
const port = 3000;

app.listen(port,() => {
    console.log("application is running")
})

function readUsersFile(){
return JSON.parse(fs.readFileSync(USERS_FILE, {encoding:"utf-8"}))
}
// log(readUsersFile())


function writeUsers(users) {
  fs.writeFileSync(USERS_FILE, JSON.stringify(users),()=> {
                    log("file updated succesfully")

  });
}

app.post("/user", express.json() ,(req , res , next) => {

    let users = readUsersFile()
    let newUser = req.body
    
    log(req.body)
    
    const isEmailExist = users.some(user => 
        user.email === newUser.email
    );

    if(isEmailExist){
        res.status(409)
        res.send({
      message: "user is already exist !",
      success: false  
    })
    }
    else{
        let maxId = 0
        if(users.length > 0) {
            maxId = Math.max(...users.map(user => user.id || 0))
        }
        newUser.id = maxId + 1
        users.push(newUser)

        writeUsers(users)
    
        res.status(201)
            res.send({
                message: "user created successfully !",
                success: true,
                data: req.body  
            })
        }
})

app.patch("/user/:id", express.json(), (req, res, next) => {
    let users = readUsersFile()
    let userId = parseInt(req.params.id)
    let updates = req.body
    
    const userIndex = users.findIndex((user, index) => (user.id || index + 1) === userId)
    
    if(userIndex === -1){
        res.status(404)
        res.send({
            message: "User ID not found."
        })
    }
    else{
        if(updates.name) users[userIndex].name = updates.name
        if(updates.age) users[userIndex].age = updates.age
        if(updates.email) users[userIndex].email = updates.email
        
        writeUsers(users)
        
        let fieldName = Object.keys(updates)[0]
        res.send({
            message: `User ${fieldName} updated successfully.`
        })
    }
})

app.delete("/user/:id", (req, res, next) => {
    let users = readUsersFile()
    let userId = parseInt(req.params.id)
    
    const userIndex = users.findIndex((user, index) => (user.id || index + 1) === userId)
    
    if(userIndex === -1){
        res.status(404)
        res.send({
            message: "User ID not found."
        })
    }
    else{
        users.splice(userIndex, 1)
        writeUsers(users)
        
        res.send({
            message: "User deleted successfully."
        })
    }
})

app.get("/user/getByName", (req, res, next) => {
    let users = readUsersFile()
    let name = req.query.name
    
    const user = users.find(user => user.name.toLowerCase() === name.toLowerCase())
    
    if(!user){
        res.status(404)
        res.send({
            success: false,
            message: "User name not found."
        })
    }
    else{
        res.send(user)
    }
})

app.get("/user", (req, res, next) => {
    let users = readUsersFile()
    res.send(users)
})

app.get("/user/filter", (req, res, next) => {
    let users = readUsersFile()
    let minAge = parseInt(req.query.minAge)
    
    const filteredUsers = users.filter(user => user.age >= minAge)
    
    if(filteredUsers.length === 0){
        res.status(404)
        res.send({
            message: "no user found"
        })
    }
    else{
        res.send(filteredUsers)
    }
})

app.get("/user/:id", (req, res, next) => {
    let users = readUsersFile()
    let userId = parseInt(req.params.id)
    
    const user = users.find((user, index) => (user.id || index + 1) === userId)
    
    if(!user){
        res.status(404)
        res.send({
            message: "User not found."
        })
    }
    else{
        res.send(user)
    }
})

