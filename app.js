const express = require('express');
const {open}=require('sqlite');
const sqlite3 = require('sqlite3')
const path = require('path');
const dbPath = path.join(__dirname,'cricketTeam.db');
const app = express()
app.use(express.json())


let db=null;
const initializeDBandServer=async()=>{
    try{
    db= await open({
         filename:dbPath,
         driver:sqlite3.Database

    })
    app.listen(5003,()=>{
    console.log('listening localhost://5003/')
    }); 
    }
    catch(e){
        console.log(e)
        process.exit(1)
    }
}




initializeDBandServer();

function convertDbObjIntoJSONObject(eachDbObj){
    return {
          
           playerId:eachDbObj.player_id,
           playerName:eachDbObj.player_name,
           jerseyNumber:eachDbObj.jersey_number,
           role:eachDbObj.role

    }
}




// GET players Details 


app.get(`/players/`,async(request,response)=>{
      let getPlayersSqlQuery = `
                                 SELECT * FROM cricket_team;
                                  `;
      let playerArray = await db.all(getPlayersSqlQuery)  ;
      let playerDetailsArrayOfJSON= playerArray.map(eachplayerObJ=>convertDbObjIntoJSONObject(eachplayerObJ) );
      response.send(playerDetailsArrayOfJSON)   ;                      

})

// Add new Player 
app.post("/players", async (req, res) => {
  const { playerName, jerseyNumber, role } = req.body;

  const addNewPlayerDataQuery = `
    INSERT INTO
        cricket_team (player_name, jersey_number, role)
    VALUES
        ('${playerName}', ${jerseyNumber}, '${role}'); 
    `;

  const newPlayerDBInsertResponse = await db.run( addNewPlayerDataQuery);

  res.send("Player Added to Team");
});
// Get player details 
app.get(`/players/:playerId/`,async(request,response)=>{
    const {playerId}=request.params;
    const getPlayerSqlQuery = `SELECT *
                                FROM cricket_team 
                                Where player_id like ${playerId}`
   let playerDetails= await db.get(getPlayerSqlQuery);
     
   response.send(convertDbObjIntoJSONObject(playerDetails))  ;                    
});

// update player details 
app.put('/players/:playerId/',async(request,response)=>{
    const{playerId} = request.params;
    const {playerName,jerseyNumber,role}= request.body;
    const upadateDetailsSqlQuery = `
                                       UPDATE 
        cricket_team
    SET 
        player_name = '${playerName}',
        jersey_number = ${jerseyNumber},
        role = '${role}'
    WHERE
        player_id = ${playerId};
    `;
     await db.run(upadateDetailsSqlQuery);
     response.send('Player Details Updated');
})

// REMOVE THE Player 
app.delete(`/players/:playerId/`,async(request,response)=>{
           const {playerId}=request.params;
           const deletePlayerQuery = `DELETE FROM 
                                        cricket_team 
                                        WHERE player_id like ${playerId};`;
            await db.run(deletePlayerQuery) ;
            response.send(`Player Removed`);

    
});
module.exports=app;
