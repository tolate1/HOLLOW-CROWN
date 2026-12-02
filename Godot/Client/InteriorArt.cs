using Godot;
using System;
using System.Collections.Generic;
using System.Linq;
namespace HollowCrown.Client
{
    public sealed class InteriorArt
    {
        public const string Revision="interior-art-06";
        readonly Dictionary<string,Texture2D> textures=new();
        public int Count=>textures.Count;
        public InteriorArt(){
            foreach(var key in new[]{"wood","stone","earth","table","counter","bed","shelf","rack","chest","crate","bench","altar","anvil","oven","throne","glow","banner","wood1","wood2","stone1","stone2","earth1","earth2","window","rug","sconce"}){
                var tex=GD.Load<Texture2D>("res://Art/Interior/"+key+".svg");
                if(tex==null)throw new InvalidOperationException("Missing interior art "+key);
                textures.Add(key,tex);
            }
        }
        public static string Floor(string kind)=>kind switch{
            "inn" or "house" or "library" or "guild" or "elder" or "credit"=>"wood",
            "forge" or "farm" or "bakery" or "sanitation"=>"earth",_=>"stone"};
        public static Vector2 Resolve(DistrictFrame frame,Vector2 point){
            foreach(var s in frame.Stations)
                if(new Rect2(s.Position.X,s.Position.Y,s.Width,s.Height).HasPoint(point))return new(s.Approach.X,s.Approach.Y);
            return point;
        }
        public void Draw(CanvasItem canvas,DistrictFrame frame,Vector2 offset,float zoom,Vector2 hero,double time,Action drawActors)
        {
            Rect2 R(float x,float y,float w,float h)=>new(offset+new Vector2(x,y)*zoom,new Vector2(w,h)*zoom);
            Color C(string value)=>new(value);
            void Fill(float x,float y,float w,float h,string color)=>canvas.DrawRect(R(x,y,w,h),C(color));
            var material=Floor(frame.RoomType);var wood=material=="wood";
            for(int y=0;y<frame.Height;y+=64)for(int x=0;x<frame.Width;x+=64){
                int variant=(x/64+2*(y/64))%3;
                var floor=textures[material+(variant==0?"":variant.ToString())];
                float w=Math.Min(64,frame.Width-x),h=Math.Min(64,frame.Height-y);
                canvas.DrawTextureRectRegion(floor,R(x,y,w,h),new Rect2(0,0,w,h));
            }
            // Wall decoration fits entirely outside the authoritative furniture footprints.
            Fill(0,0,frame.Width,12,wood?"5d4c37":"66695c");Fill(0,0,frame.Width,3,"393b31");
            Fill(0,0,4,frame.Height,"49473a");Fill(frame.Width-4,0,4,frame.Height,"3e4138");
            Fill(4,11,frame.Width-8,2,wood?"998363":"8c8d7e");
            // Subtle wall contact shadows, confined to the noninteractive edge.
            for(int i=0;i<5;i++)canvas.DrawRect(R(4,13+i,frame.Width-8,1),new Color(.14f,.13f,.10f,.13f-i*.022f));
            if(frame.RoomType is not ("jail" or "warehouse" or "treasury")){
                canvas.DrawTextureRect(textures["window"],R(frame.Width*.25f-8,1,16,11),false);
                canvas.DrawTextureRect(textures["window"],R(frame.Width*.75f-8,1,16,11),false);
            }
            for(int x=8;x<frame.Width-8;x+=16)Fill(x,4,1,7,wood?"927b58":"87897b");
            Fill(0,frame.Height-4,frame.Width,4,"484537");
            var exit=frame.Exit;Fill(exit.X-9,frame.Height-8,18,8,"9c8864");Fill(exit.X-7,frame.Height-3,14,3,"c1ad83");
            if(frame.RoomType is "church" or "castle" or "hall"){
                canvas.DrawTextureRect(textures["rug"],R(frame.Width/2-12,17,24,frame.Height-38),false);
            }
            if(frame.RoomType is "church" or "castle" or "hall")canvas.DrawTextureRect(textures["banner"],R(frame.Width/2-8,1,16,12),false);
            if(frame.RoomType is "inn" or "house" or "library"){
                float y=Math.Max(54,frame.Height-48);canvas.DrawTextureRect(textures["rug"],R(frame.Width/2-14,y,28,24),false);
            }
            if(frame.RoomType is "forge" or "bakery")for(int i=0;i<6;i++)Fill(12+i*4,65+(i%3)*3,2,1,"463e32");
            foreach(var s in frame.Stations){
                if(s.Width<=0||s.Height<=0)continue;
                var key=textures.ContainsKey(s.Kind)?s.Kind:"table";
                var r=R(s.Position.X,s.Position.Y,s.Width,s.Height);
                // Small contact shadow inside the station footprint, not an extra collider.
                canvas.DrawRect(new Rect2(r.Position+new Vector2(zoom,zoom*2),r.Size-new Vector2(zoom,zoom*2)),new Color(.11f,.12f,.09f,.32f));
                canvas.DrawTextureRect(textures[key],r,false);
            }
            foreach(var item in frame.Fixtures??Array.Empty<RoomFixture>()){
                var r=R(item.Position.X,item.Position.Y,item.Width,item.Height);
                canvas.DrawRect(r,new Color(.12f,.13f,.10f,.22f));
                canvas.DrawTextureRect(textures.TryGetValue(item.Kind,out var texture)?texture:textures["table"],r,false);
            }
            foreach(var wall in frame.Walls??Array.Empty<RoomWall>()){
                var x=wall.Position.X;var y=wall.Position.Y;
                Fill(x,y,wall.Width,wall.Height,wood?"66513b":"66695f");
                Fill(x,y,wall.Width,1,wood?"ac9165":"aaa996");
                Fill(x,y+wall.Height-1,wall.Width,1,"3c3d33");
                if(wall.Width>wall.Height){
                    for(float v=4;v<wall.Width-3;v+=8)Fill(x+v,y+1,1,wall.Height-2,wood?"594531":"52554d");
                    Fill(x+wall.Width-2,y,2,wall.Height,"b0a080");
                }else{
                    for(float v=4;v<wall.Height-3;v+=8)Fill(x+1,y+v,wall.Width-2,1,wood?"594531":"52554d");
                    Fill(x,y+wall.Height-2,wall.Width,2,"b0a080");
                }
            }
            drawActors?.Invoke();
            canvas.DrawRect(R(0,0,frame.Width,frame.Height),new Color(.10f,.12f,.15f,InteriorScene.Ambient(frame.Phase)));
            // Clip each radial texture to the room, using a proportional source rectangle.
            foreach(var lamp in InteriorScene.Lamps(frame)){
                var radius=lamp.Radius;var x=lamp.Position.X-radius;var y=lamp.Position.Y-radius;
                float left=Math.Max(0,x),top=Math.Max(0,y),right=Math.Min(frame.Width,x+radius*2),bottom=Math.Min(frame.Height,y+radius*2);
                if(right<=left||bottom<=top)continue;
                float scale=128/(radius*2);
                canvas.DrawTextureRectRegion(textures["glow"],R(left,top,right-left,bottom-top),new Rect2((left-x)*scale,(top-y)*scale,(right-left)*scale,(bottom-top)*scale),new Color(1,1,1,InteriorScene.Intensity(lamp,frame.Phase,time)));
                if(lamp.Kind=="candle"&&lamp.Position.Y<=13)canvas.DrawTextureRect(textures["sconce"],R(lamp.Position.X-3,lamp.Position.Y-5,6,9),false);
                else Fill(lamp.Position.X-1,lamp.Position.Y-1,2,2,"e7bb72");
            }
            foreach(var s in frame.Stations){
                var pos=offset+new Vector2(s.Approach.X,s.Approach.Y)*zoom;
                var active=Math.Abs(hero.X-s.Approach.X)+Math.Abs(hero.Y-s.Approach.Y)<=6;
                canvas.DrawArc(pos,Math.Max(3,zoom*2.5f),0,Mathf.Tau,16,C(active?"e5cc91":"9f987e"),Math.Max(1,zoom*.35f),true);
                if(active)canvas.DrawString(ThemeDB.FallbackFont,pos+new Vector2(8,15),s.Label,HorizontalAlignment.Left,-1,12,C("e5d7b8"));
            }
            var ep=offset+new Vector2(exit.X,exit.Y)*zoom;
            canvas.DrawString(ThemeDB.FallbackFont,ep+new Vector2(-14,15),"Выход",HorizontalAlignment.Left,-1,12,C("ddd1b1"));
        }
    }
}
