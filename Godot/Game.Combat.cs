using Godot;
using HollowCrown.Client;
using System;
using System.Linq;
using Newtonsoft.Json;
using Newtonsoft.Json.Linq;

public partial class Game : Control
{
    void PlayCue(int id)
    {
        if(cues.TryGetValue(id,out var stream)){combatAudio.Stream=stream;combatAudio.Play();cueCount++;}
    }
    void BattleCommand(string method,JArray args=null)
    {
        var before=battle;var r=Call(method,args);
        battle=(JObject)r["result"];canvas.Battle=battle;
        if(before!=null){
            canvas.HeroMoving=MapCanvas.P(before["hero"]).DistanceTo(MapCanvas.P(battle["hero"]))>.01f;
            canvas.EnemyMoving=MapCanvas.P(before["enemy"]).DistanceTo(MapCanvas.P(battle["enemy"]))>.01f;
            if((int)battle["hero"]["hp"]<(int)before["hero"]["hp"])PlayCue(90);
            if((int)battle["enemy"]["hp"]<(int)before["enemy"]["hp"])PlayCue(125);
            if((float)battle["attackWind"]>(float)before["attackWind"])PlayCue(190);
            if((float)battle["dodgeTime"]>(float)before["dodgeTime"])PlayCue(310);
        }
        canvas.QueueRedraw();
        if((bool?)r["finished"]==true||(bool?)r["paused"]==true){battle=null;navigation.EndBattle();Refresh();}
    }
    void AdvanceRoute(double delta)
    {
        if(navigation.Advance(delta,out var point))
        {
            canvas.VisualHero=navigation.IsWalking?point:(Vector2?)null;
            canvas.QueueRedraw();
        }
    }
    public override void _Process(double delta)
    {
        if(canvas==null||qa)return;
        try{
            if(navigation.IsWalking){AdvanceRoute(delta);return;}
            if(battle==null)return;
            combatInput.Sample(delta,
                Input.IsPhysicalKeyPressed(Key.A)||Input.IsPhysicalKeyPressed(Key.Left),
                Input.IsPhysicalKeyPressed(Key.D)||Input.IsPhysicalKeyPressed(Key.Right),
                Input.IsPhysicalKeyPressed(Key.W)||Input.IsPhysicalKeyPressed(Key.Up),
                Input.IsPhysicalKeyPressed(Key.S)||Input.IsPhysicalKeyPressed(Key.Down),
                Input.IsPhysicalKeyPressed(Key.Space),Input.IsPhysicalKeyPressed(Key.Shift));
            while(battle!=null&&combatInput.TryTakeStep(out var frame))
                BattleCommand("battleTick",new JArray(frame.Delta,frame.X,frame.Y,frame.Attack,frame.Dodge));
            if(battle!=null)info.Text="Здоровье: "+battle["hero"]["hp"]+"\nПротивник: "+battle["enemy"]["hp"]+"/"+battle["enemy"]["max"]+"\nWASD · Space · Shift";
        }catch(Exception e){GD.PushError(e.Message);message.Text=e.Message;}
    }
}
