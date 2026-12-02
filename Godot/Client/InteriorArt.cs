using Godot;
using System;
using System.Collections.Generic;
using System.Linq;
namespace HollowCrown.Client
{
    public sealed class InteriorArt
    {
        public const string Revision="interior-art-01";
        readonly Dictionary<string,Texture2D> textures=new();
        public int Count=>textures.Count;
        public InteriorArt(){
            foreach(var key in new[]{"wood","stone","earth","table","counter","bed","shelf","rack","chest","crate","bench","altar","anvil","oven","throne"}){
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
        public void Draw(CanvasItem canvas,DistrictFrame frame,Vector2 offset,float zoom,Vector2 hero)
        {
            Rect2 R(float x,float y,float w,float h)=>new(offset+new Vector2(x,y)*zoom,new Vector2(w,h)*zoom);
            Color C(string value)=>new(value);
            void Fill(float x,float y,float w,float h,string color)=>canvas.DrawRect(R(x,y,w,h),C(color));
            var wood=Floor(frame.RoomType)=="wood";var floor=textures[Floor(frame.RoomType)];
            for(float y=0;y<frame.Height;y+=32)for(float x=0;x<frame.Width;x+=32){
                float w=Math.Min(32,frame.Width-x),h=Math.Min(32,frame.Height-y);
                canvas.DrawTextureRectRegion(floor,R(x,y,w,h),new Rect2(0,0,w,h));
            }
            // Wall decoration fits entirely outside the authoritative furniture footprints.
            Fill(0,0,frame.Width,12,wood?"5d4c37":"66695c");Fill(0,0,frame.Width,3,"393b31");
            Fill(0,0,4,frame.Height,"49473a");Fill(frame.Width-4,0,4,frame.Height,"3e4138");
            Fill(4,11,frame.Width-8,2,"aaa086");
            for(int x=8;x<frame.Width-8;x+=16)Fill(x,4,1,7,wood?"927b58":"87897b");
            Fill(0,frame.Height-4,frame.Width,4,"484537");
            var exit=frame.Exit;Fill(exit.X-9,frame.Height-8,18,8,"9c8864");Fill(exit.X-7,frame.Height-3,14,3,"c1ad83");
            if(frame.RoomType is "church" or "castle" or "hall"){
                Fill(frame.Width/2-13,18,26,frame.Height-38,"6e5140");
                Fill(frame.Width/2-12,19,24,frame.Height-40,"8a6e53");
                Fill(frame.Width/2-11,19,1,frame.Height-40,"bb9d6f");
                Fill(frame.Width/2+10,19,1,frame.Height-40,"bb9d6f");
            }
            foreach(var s in frame.Stations){
                if(s.Width<=0||s.Height<=0)continue;
                var key=textures.ContainsKey(s.Kind)?s.Kind:"table";
                var r=R(s.Position.X,s.Position.Y,s.Width,s.Height);
                canvas.DrawRect(r,new Color(.12f,.13f,.10f,.30f));
                canvas.DrawTextureRect(textures[key],r,false);
            }
            var tint=frame.Phase==3?new Color(.14f,.17f,.23f,.30f):new Color(.51f,.35f,.20f,.06f);
            canvas.DrawRect(R(0,0,frame.Width,frame.Height),tint);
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
