import { useState, useEffect } from "react";
import {
  Table,
  Button,
  OverlayTrigger,
  Tooltip,
  Modal,
  Form,
} from "react-bootstrap";
import { FaTrash, FaPlus } from "react-icons/fa";

const InstituicaoEnsino = () => {
  const [instituicoesEnsino, setInstituicoesEnsino] = useState([]);
  const [showModal, setShowModal] = useState(false); //exibição do modal

  //receber dados form
  const [formData, setFormData] = useState({
    no_entidade: "",
    co_entidade: "",
    no_municipio: "",
    qt_mat_bas: "",
  });

  //
  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((anteriores) => ({
      ...anteriores,
      [name]: value,
    }));
  };

  const handleConferirDados = () => {
    console.log("Dados do formulário:", formData);
  };
  // Cadastra uma instituição na API
  const handleSubmit = (event) => {
    event.preventDefault();

    const novaInstituicao = {
      id: Number(formData.co_entidade),
      no_entidade: formData.no_entidade.trim(),
      co_entidade: Number(formData.co_entidade),
      no_municipio: formData.no_municipio.trim(),
      qt_mat_bas: Number(formData.qt_mat_bas),
    };

    fetch("http://localhost:5000/instituicoesensino", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(novaInstituicao),
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Status ${response.status}`);
        }

        return response.json();
      })
      .then((dados) => {
        setInstituicoesEnsino((anteriores) => [...anteriores, dados]);

        setFormData({
          no_entidade: "",
          co_entidade: "",
          no_municipio: "",
          qt_mat_bas: "",
        });

        setShowModal(false);

        alert("Instituição cadastrada com sucesso!");
      })
      .catch((error) => {
        console.log("Erro ao cadastrar a instituição.", error);
        alert("Não foi possível cadastrar a instituição.");
      });
  };

  const handleClickAdicionarIE = () => {
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
  };
  useEffect(() => {
    fetch("http://localhost:5000/instituicoesensino")
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Status ${response.status}`);
        }

        return response.json();
      })
      .then((dados) => {
        setInstituicoesEnsino(dados);
      })
      .catch((error) => {
        console.log("Erro ao buscar as instituições.", error);
      });
  }, []);
  // valores ausentes não representam zero matrículas e não entram no ranking.
  let ranking = [...instituicoesEnsino].filter((instituicao) => {
    return instituicao.qt_mat_bas !== null;
  });

  ranking.sort((a, b) => {
    if (a.qt_mat_bas === b.qt_mat_bas) {
      return a.co_entidade - b.co_entidade;
    }
    return b.qt_mat_bas - a.qt_mat_bas;
  });

  let dezMaioresInstituicoes = ranking.slice(0, 10);

  // função de remover instituicoes
  const removerHandleClick = (id) => {
    if (
      !window.confirm("Deseja realmente remover esta Instituição de Ensino?")
    ) {
      return;
    }

    // Itens criados só no estado local (botão "+") não têm id na API
    if (id === undefined) {
      setInstituicoesEnsino(
        instituicoesEnsino.filter((ie) => ie.id !== undefined),
      );
      return;
    }

    fetch(`http://localhost:5000/instituicoesensino/${id}`, {
      method: "DELETE",
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Status ${response.status}`);
        }
        // Remove a IE da lista local sem recarregar da API
        setInstituicoesEnsino((anteriores) =>
          anteriores.filter((ie) => ie.id !== id),
        );
      })
      .catch((error) => {
        console.log("Erro ao remover a IE.", error);
      });
  };

  return (
    <>
      <div className="page-intro">
        <p className="eyebrow">censo escolar 2025 - ranking</p>
        <h1>Instituições de Ensino</h1>
        <p>
          As 10 instituições da paraíba com mais matrículas totais da educação
          básica.
        </p>
      </div>

      <section className="ranking-section">
        <div className="ranking-heading">
          <div>
            <h2>Maiores por número de matrículas</h2>
            <p>
              Classificação por <code>qt_mat_bas</code>, em ordem decrescente.
            </p>
          </div>
          <span className="ranking-label">PARAÍBA · PB</span>
        </div>

        <div className="d-flex justify-content-end mb-3">
          <Button
            className="btn"
            variant="primary"
            onClick={handleClickAdicionarIE}
          >
            <FaPlus /> Adicionar
          </Button>
        </div>

        <Table striped bordered hover responsive className="ranking-table">
          <caption>
            Ranking estadual do Censo Escolar 2025 por matrículas totais.
          </caption>
          <thead>
            <tr>
              <th scope="col">Posição</th>
              <th scope="col">Instituição de Ensino</th>
              <th scope="col">Código Inep</th>
              <th scope="col">Município</th>
              <th scope="col" className="text-end">
                Matrículas totais
              </th>
              <th scope="col">Ações</th>
            </tr>
          </thead>
          <tbody>
            {dezMaioresInstituicoes.map((instituicao, i) => {
              return (
                <tr key={instituicao.co_entidade}>
                  <td>
                    <span className="rank-position">{i + 1}</span>
                  </td>
                  <th scope="row">{instituicao.no_entidade}</th>
                  <td>{instituicao.co_entidade}</td>
                  <td>{instituicao.no_municipio}</td>
                  <td className="text-end enrollment-number">
                    {instituicao.qt_mat_bas}
                  </td>
                  <td>
                    <OverlayTrigger
                      placement="top"
                      overlay={<Tooltip>Remover</Tooltip>}
                    >
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => removerHandleClick(instituicao.id)}
                      >
                        <FaTrash />
                      </Button>
                    </OverlayTrigger>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </Table>

        <p className="ranking-note">
          Em caso de empate, o menor código Inep aparece primeiro, registros sem
          informação de matrículas não entram no ranking. A medida utilizada é o
          campo total sem somar novamente as etapas de ensino.
        </p>
      </section>

      {/* modal */}
      <Modal
        show={showModal}
        onHide={handleCloseModal}
        centered
        aria-labelledby="modal-adicionar-titulo"
      >
        <Modal.Header closeButton>
          <Modal.Title id="modal-adicionar-titulo">
            Adicionar Instituição de Ensino
          </Modal.Title>
        </Modal.Header>

        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            <Form.Group className="mb-3" controlId="formNomeEntidade">
              <Form.Label>Nome da instituição</Form.Label>
              <Form.Control
                type="text"
                name="no_entidade"
                value={formData.no_entidade}
                onChange={handleChange}
                required
              />
            </Form.Group>

            <Form.Group className="mb-3" controlId="formCodigoInep">
              <Form.Label>Código Inep</Form.Label>
              <Form.Control
                type="text"
                inputMode="numeric"
                name="co_entidade"
                value={formData.co_entidade}
                onChange={handleChange}
                required
              />
            </Form.Group>

            <Form.Group className="mb-3" controlId="formMunicipio">
              <Form.Label>Município</Form.Label>
              <Form.Control
                type="text"
                name="no_municipio"
                value={formData.no_municipio}
                onChange={handleChange}
                required
              />
            </Form.Group>

            <Form.Group className="mb-3" controlId="formMatriculas">
              <Form.Label>Matrículas totais</Form.Label>
              <Form.Control
                type="number"
                min={0}
                step={1}
                name="qt_mat_bas"
                value={formData.qt_mat_bas}
                onChange={handleChange}
                required
              />
            </Form.Group>
          </Modal.Body>

          <Modal.Footer>
            <Button
              variant="secondary"
              type="button"
              onClick={handleCloseModal}
            >
              Cancelar
            </Button>

            <Button
              variant="primary"
              type="button"
              onClick={handleConferirDados}
            >
              Conferir dados
            </Button>

            <Button variant="success" type="submit">
              Cadastrar
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </>
  );
};

export default InstituicaoEnsino;
