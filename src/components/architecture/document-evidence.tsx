import { Localized as T } from '../language';

export function DocumentEvidence() {
  return <figure className="system-map" id="agent-context-firewall">
    <table className="atlas-table" aria-describedby="document-evidence-caption">
      <thead><tr>
        <th scope="col"><T en="Document evidence" zh="文档证据" /></th>
        <th scope="col"><T en="What the runtime checks" zh="运行时检查的内容" /></th>
      </tr></thead>
      <tbody>
        <tr><th scope="row"><T en="Input passages" zh="输入段落" /></th>
          <td><T en="The document planner groups eligible passages under both a token estimate and a serialized byte limit." zh="文档规划器按预估词元数和序列化后的字节数，将可用段落分组。" /></td></tr>
        <tr><th scope="row"><T en="Candidate quotation" zh="候选引文" /></th>
          <td><T en="The verifier searches the supplied passages for a matching excerpt and discards repeated quotations." zh="验证器在本组原文中查找相符的摘录，并去除重复引文。" /></td></tr>
        <tr><th scope="row"><T en="Saved reference" zh="留存的引用" /></th>
          <td><T en="Each accepted excerpt carries the source page and section and counts toward the evidence budget." zh="每段采纳的引文保留来源页码与小节，并计入证据的词元预算。" /></td></tr>
      </tbody>
    </table>
    <figcaption id="document-evidence-caption"><T en="Document review within one run, from the passages available to the model to a reference the reader can check." zh="一次文档审阅中，从提供给模型的段落到读者可核对的引用。" /></figcaption>
  </figure>;
}
