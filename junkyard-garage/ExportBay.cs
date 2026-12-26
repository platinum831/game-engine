// Place under Assets/Editor in the reference Unity project. Batch mode only.
using System;
using System.IO;
using System.Linq;
using System.Collections.Generic;
using System.Reflection;
using UnityEngine;
using JunkyardGarage;
public static class ExportBay {
 [Serializable] class Item {
  public string id,parent,name;
  public Vector3 position,scale,center,size;
  public Quaternion rotation;
  public string[] components;
  public string color,texture;
 }
 [Serializable] class Scene { public List<Item> objects=new List<Item>(); }
 public static void Run(){
  if(!Application.isBatchMode)throw new InvalidOperationException();
  var go=new GameObject("Isolated exporter");
  go.SetActive(false);
  var manager=go.AddComponent<GameManager>();
  var data=SaveData.CreateNew();data.yard=new YardEconomy();
  typeof(GameManager).GetProperty("Data").SetValue(manager,data);
  typeof(GameManager).GetMethod("CreateDriveBay",BindingFlags.NonPublic|BindingFlags.Instance).Invoke(manager,new object[]{false});
  var root=go.transform.Find("Bay 01");
  var scene=new Scene();
  void Visit(Transform t,string path,string parent){
   var rec=new Item{id=path,parent=parent,name=t.name,position=t.localPosition,rotation=t.localRotation,scale=t.localScale,
    components=t.GetComponents<Component>().Select(c=>c?c.GetType().Name:"MissingScript").ToArray()};
   var collider=t.GetComponent<BoxCollider>();
   if(collider){rec.center=collider.center;rec.size=collider.size;}
   var render=t.GetComponent<Renderer>();
   if(render&&render.sharedMaterial){
    var mat=render.sharedMaterial;
    if(mat.HasProperty("_Color"))rec.color="#"+ColorUtility.ToHtmlStringRGB(mat.color);
    if(mat.HasProperty("_MainTex")&&mat.mainTexture)rec.texture=mat.mainTexture.name;
   }
   scene.objects.Add(rec);
   var counts=new Dictionary<string,int>();
   foreach(Transform child in t){
    string name=Uri.EscapeDataString(child.name);
    int i;counts.TryGetValue(name,out i);counts[name]=i+1;
    Visit(child,path+"/"+name+"."+i,path);
   }
  }
  Visit(root,"jg.bay01",null);
  File.WriteAllText(Environment.GetEnvironmentVariable("JG_BAY_OUTPUT"),JsonUtility.ToJson(scene));
  Debug.Log("JG EXPORT "+scene.objects.Count);
 }
}
