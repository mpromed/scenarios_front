import test from 'node:test'
import assert from 'node:assert/strict'
import {gameQuestContext,saveGameQuest} from './gameQuestBackend.js'
const query={game_uid:'player-42',game_quest:'10',game_attempt:'12345678-1234-4123-8123-123456789abc',game_backend:'https://ozongame-dev.80-242-61-200.sslip.io'}
test('URL context binds UID, attempt, game quest and scenario to an allowed backend',()=>{
 assert.equal(gameQuestContext(query,414).uid,'player-42')
 for(const invalid of [{...query,game_uid:''},{...query,game_backend:'https://untrusted.example'},{...query,game_attempt:'bad'},{...query,game_quest:11}])assert.equal(gameQuestContext(invalid,414),null)
})
test('final step uses only the backend with the exact identity and step',async()=>{
 let captured;const result=await saveGameQuest(gameQuestContext(query,414),'final-step',200,async(url,options)=>{captured={url,options};return {ok:true,json:async()=>({completed:true,finished:false})}})
 assert.equal(result.completed,true);assert.equal(captured.url,query.game_backend+'/api/quests/complete')
 assert.deepEqual(JSON.parse(captured.options.body),{uid:'player-42',questId:10,attempt:query.game_attempt,scenarioId:414,stepId:200,phase:'final-step'})
 assert.equal(captured.options.keepalive,true)
})
test('wrong steps, network errors and unconfirmed finishes are not treated as saved',async()=>{
 const context=gameQuestContext(query,414)
 await assert.rejects(saveGameQuest(context,'final-step',100))
 await assert.rejects(saveGameQuest(context,'finish',200,async()=>({ok:false})))
 await assert.rejects(saveGameQuest(context,'finish',200,async()=>({ok:true,json:async()=>({completed:true,finished:false})})))
})
