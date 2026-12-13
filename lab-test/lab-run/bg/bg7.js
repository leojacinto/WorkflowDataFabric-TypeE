var SC='a4fd2da13bf8be5062f31831a3e45ac9'; var g=new GlideRecord('sys_aix_widget'); g.setWorkflow(false); g.addQuery('sys_scope',SC); g.query(); var d=0,t=0; while(g.next()){ t++; if(g.deleteRecord()) d++; }
var c=new GlideRecord('sys_aix_widget'); c.setWorkflow(false); c.addQuery('sys_scope',SC); c.query(); gs.info('WGT2 total='+t+' deleted='+d+' remaining='+c.getRowCount());
