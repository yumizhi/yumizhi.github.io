import { Localized as Text } from './language';

export function AgentContextBoundary() {
  return <figure className="record-study" id="agent-context-boundary">
    <div className="context-host">
      <h3><Text en="Project worker" zh="项目工作进程" /></h3>
      <p><Text en="Published step · Member and deployment grants" zh="已发布步骤 · 成员与部署授权" /></p>
      <div className="context-call"><h4><Text en="Pi model step" zh="Pi 模型步骤" /></h4>
        <dl>
          <div><dt><Text en="Instructions" zh="指令" /></dt><dd><Text en="Step prompt and citation rules" zh="步骤提示与引用规则" /></dd></div>
          <div><dt><Text en="Input" zh="输入" /></dt><dd><code>input · evidence · records</code></dd></div>
          <div><dt><Text en="Tools" zh="工具" /></dt><dd><Text en="One read handle per configured resource" zh="每项获准资源对应一个读取接口" /></dd></div>
        </dl>
      </div>
      <div className="context-commit"><Text en="Worker transaction" zh="工作进程事务" /><span><Text en="Artifact and step checkpoint" zh="产物与步骤检查点" /></span></div>
    </div>
    <figcaption><Text en="The model call has a bounded input and tool set. After it returns, the worker can commit an artifact and the step that produced it together." zh="模型调用仅接收本步的输入和工具。调用返回后，工作进程可以将产物和生成它的步骤检查点一起提交。" /></figcaption>
  </figure>;
}

export function RestoredVolumes() {
  return <figure className="record-study" id="epub-restore-map">
    <div className="restore-books"><div className="merged-package"><strong>Light and Shade</strong>
      <span><Text en="Collection package" zh="合集包文档" /></span><code>OEBPS/content.opf</code></div>
      <div className="restore-columns">{['light','shade'].map((name,i) => <div key={name}>
        <h3>{name}.epub</h3>
        <dl>
          <div><dt><Text en="Read from the collection" zh="从合订包读取" /></dt><dd><code>v{i+1}/chapters/01.xhtml</code></dd></div>
          <div><dt><Text en="Write into this volume" zh="写入此卷" /></dt><dd><code>chapters/01.xhtml</code></dd></div>
          <div><dt><Text en="Spine entry" zh="书脊条目" /></dt><dd><code>text</code></dd></div>
        </dl>
      </div>)}</div></div>
    <figcaption><Text en="The two source records name different members of the collection. Each reconstructed package can use the original chapter path and manifest ID inside its own archive." zh="两条来源记录指向合订包中的不同成员。拆出的两卷各自拥有独立的归档，因此都可以恢复原来的章节路径和清单标识。" /></figcaption>
  </figure>;
}
