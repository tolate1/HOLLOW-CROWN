using Godot;
using System;

// Authored cloth silhouettes. The original combat atlas remains exclusively in combat.
public partial class MapCanvas
{
    void DrawCitizen(Vector2 feet,string job,string id,string role,bool hero,bool moving,string weapon,string armor)
    {
        int variant=0;unchecked{foreach(char c in id??"")variant=(variant*31+c)&0x7fffffff;}
        bool child=role=="child";
        float scale=Math.Max(.65f,Mathf.Round(zoom*(child?.43f:hero?.64f:.55f)*4)/4);
        float px=Mathf.Round(feet.X-5*scale),py=Mathf.Round(feet.Y-15*scale);
        void R(int x,int y,int w,int h,string color)=>DrawRect(new Rect2(px+x*scale,py+y*scale,w*scale,h*scale),C(color));
        string cloth=job switch {"guard"=>"68716a","smith"=>"685d4d","farm"=>"8a7950","bake"=>"9b8b6c","scribe"=>"69687a","merchant"=>"80634b","cleaner"=>"6e7c65",_=>new[]{"887252","777b65","746255","6d6c58"}[variant%4]};
        string dark=job=="guard"?"444b46":"51493c";
        string skin=new[]{"c7a582","ae8967","d1b18a"}[variant%3];
        string hair=new[]{"594733","726048","403a30"}[variant%3];
        if(hero){cloth="776e53";dark="464a3d";skin="c3a17e";hair="65503c";}
        if(hero&&!string.IsNullOrEmpty(armor)){cloth="7c837b";dark="505a55";}
        // Full body uses integer pixel rows and a restrained outline.
        R(3,0,4,1,"35382e");R(2,1,6,4,"35382e");R(3,1,4,4,skin);R(3,1,4,1,hair);R(3,2,1,2,hair);R(6,3,1,1,"66523d");
        R(2,5,6,1,"34362d");R(1,6,8,6,"34362d");R(2,6,6,6,cloth);R(3,6,4,1,"a19476");R(2,8,1,3,dark);
        R(1,7,1,3,dark);R(8,7,1,3,dark);R(1,10,1,1,skin);R(8,10,1,1,skin);
        R(2,10,6,1,dark);R(5,10,1,1,"b0a078");R(2,12,6,1,"3c3c31");
        int step=moving?(int)(Time.GetTicksMsec()/120%2):0;
        R(3,12,2,3-step,"4b4739");R(6,12,2,2+step,"554b39");
        R(2,14-step,3,1,"31332b");R(6,13+step,3,1,"31332b");
        if(job=="guard"&&!hero){R(2,0,6,2,"777e73");R(1,2,8,1,"555e56");R(2,6,6,3,"798079");R(9,4,1,10,"9a917a");}
        else if(job=="smith"||job=="bake"){R(3,7,4,4,"a28e6c");R(3,9,4,1,"807057");}
        else if(variant%3==0&&!hero){R(2,0,6,2,"7f775f");R(1,2,8,1,"635e49");}
        if(hero&&!string.IsNullOrEmpty(weapon)){R(9,5,1,8,weapon=="staff"?"8e7250":"9ca49a");R(8,11,3,1,"7d684a");}
        if(hero){R(4,5,2,1,"baaa7a");}
    }
}
